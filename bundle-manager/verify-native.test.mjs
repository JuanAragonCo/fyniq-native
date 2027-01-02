// Run with node --test bundle-manager/verify-native.test.mjs on a Mac after compiling Android.
// Only temporary copies of the native sources get the per-run test key.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash, generateKeyPairSync, sign } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { globSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';

const { publicKey, privateKey } = generateKeyPairSync('ed25519');
const point = publicKey.export({ format: 'der', type: 'spki' }).subarray(-32).toString('base64');
const sshKey = 'AAAAC3NzaC1lZDI1NTE5AAAAIPRy9rdbMdwk3H/lrEhdWJsqk8pS/3N8kTDYMELsHMw2';
const pinned = Buffer.from(sshKey, 'base64').subarray(-32).toString('base64');
const prodSSHKey = 'AAAAC3NzaC1lZDI1NTE5AAAAIKuLLt4itiZjPkHxiSUykn+f2rIzTGr8XP7Ewz7oOrAJ';
const prodPinned = Buffer.from(prodSSHKey, 'base64').subarray(-32).toString('base64');
const wrongKey = generateKeyPairSync('ed25519').privateKey;
const canonical = value => JSON.stringify(value, (_, v) => v && typeof v === 'object' && !Array.isArray(v)
  ? Object.fromEntries(Object.keys(v).sort().map(k => [k, v[k]])) : v);
const signature = value => sign(null, Buffer.from(canonical(value)), privateKey).toString('base64');

function fixtures(dir, platform) {
  const metadata = { environment: 'prod', platform, keyId: 'arbitrary', version: 4, nativeVersion: '1.0.0' };
  function file(path, bytes) {
    const size = bytes.length;
    const sha256 = createHash('sha256').update(bytes).digest('hex');
    const kind = path ? 'asset' : 'bundle';
    const signed = signature({ schema: 1, ...metadata, kind, path: path ?? '', size, sha256 });
    return { path, size, sha256, url: 'https://example.org/' + kind, [path ? 'signature' : 'bundleSignature']: signed };
  }
  const asset = file('assets/icon.png', 'icon');
  const manifest = { ...metadata, ...file(undefined, 'code'), assets: [asset], extra: ['é/😀', true, null, '\n'] };
  const cases = {
    valid: {}, wrongKey: {}, tamper: {}, changedBundle: {}, changedAsset: {}, missingAsset: {},
    wrongPlatform: { platform: 'web' }, wrongEnvironment: { environment: 'other' },
    future: { nativeVersion: '2.0.0' }, size: { size: 1 },
    omittedBundlePath: { bundleSignature: signature({
      schema: 1, ...metadata, kind: 'bundle', size: manifest.size, sha256: manifest.sha256,
    }) },
    wrongBundleSignature: { bundleSignature: asset.signature },
    wrongAssetSignature: { assets: [{ ...asset, signature: manifest.bundleSignature }] },
    duplicate: { assets: [asset, asset] }, traversal: { assets: [{ ...asset, path: '../icon.png' }] },
  };
  for (const [name, changes] of Object.entries(cases)) {
    const root = join(dir, name);
    mkdirSync(join(root, 'assets'), { recursive: true });
    const payload = { ...manifest, ...changes };
    const manifestSignature = name === 'wrongKey'
      ? sign(null, Buffer.from(canonical(payload)), wrongKey).toString('base64')
      : signature(payload);
    if (name === 'tamper') payload.url += '?changed';
    writeFileSync(join(root, 'manifest.json'), JSON.stringify({ ...payload, manifestSignature }, null, 2));
    writeFileSync(join(root, 'main.jsbundle'), name === 'changedBundle' ? 'xxxx' : 'code');
    if (name !== 'missingAsset') writeFileSync(join(root, asset.path), name === 'changedAsset' ? 'xxxx' : 'icon');
  }
  return Object.keys(cases);
}

for (const [platform, target, expectedKey] of [
  ['ios', 'Fyniq', prodPinned],
  ['ios', 'finiq-dev', pinned],
  ['android', 'android', pinned],
]) test(platform + ' signed release verification ' + target, () => {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), 'fyniq-verifier-')));
  const run = (cmd, ...args) => execFileSync(cmd, args, { cwd: dir, encoding: 'utf8' });
  try {
    const cases = fixtures(dir, platform);
    const ios = platform === 'ios';
    const filename = ios ? 'BundleSignatureVerifier.swift' : 'BundleSignatureVerifier.kt';
    const source = readFileSync(new URL('../' + (ios ? 'ios/finiq/' :
      'android/app/src/main/java/com/anonymous/households/') + filename, import.meta.url), 'utf8');
    assert.ok(source.includes(expectedKey));
    writeFileSync(join(dir, filename), source.replace(expectedKey, point));
    let result;
    if (ios) {
      writeFileSync(join(dir, 'main.swift'), `
import Foundation
let defaults = UserDefaults(suiteName: UUID().uuidString)!
let activeKey = "bundleUpdate.activeSlot"
let valid = URL(fileURLWithPath: "valid", isDirectory: true).standardizedFileURL
defaults.set("green", forKey: activeKey)
defaults.set("/old-container/main.jsbundle", forKey: "bundleUpdate.path.green")
let moved = BundleSignatureVerifier.slotState(defaults: defaults, directory: { _ in valid }, nativeVersion: "1.0.0")
precondition(moved["slot"] as? String == "green" && moved["version"] as? Int == 4)
precondition(defaults.string(forKey: "bundleUpdate.path.green") == valid.appendingPathComponent("main.jsbundle").path)
let missing = BundleSignatureVerifier.slotState(defaults: defaults, directory: { _ in valid.appendingPathComponent("missing") }, nativeVersion: "1.0.0")
precondition(missing["slot"] as? String == "embedded" && defaults.string(forKey: activeKey) == nil)
for name in CommandLine.arguments.dropFirst() {
  let root = URL(fileURLWithPath: name, isDirectory: true).standardizedFileURL
  let json = try String(contentsOf: root.appendingPathComponent("manifest.json"), encoding: .utf8)
  let preflight = try? BundleSignatureVerifier.verify(json, root: nil, nativeVersion: "")
  if preflight == 4 { print("preflight " + name) }
  if (try? BundleSignatureVerifier.verify(json, root: root, nativeVersion: "1.0.0")) == 4 { print(name) }
}`);
      run('swiftc', ...(target === 'finiq-dev' ? ['-D', 'FYNIQ_DEV'] : []), '-module-cache-path', 'cache', filename, 'main.swift', '-o', 'verify');
      result = run('./verify', ...cases);
    } else {
      const gradle = process.env.GRADLE_USER_HOME || join(homedir(), '.gradle');
      const find = pattern => {
        const path = globSync(join(gradle, pattern)).sort().at(-1);
        assert.ok(path, 'Missing Gradle dependency ' + pattern);
        return path;
      };
      const lib = find('wrapper/dists/gradle-*-bin/*/gradle-*/lib/kotlin-compiler-embeddable-*.jar').split('/kotlin-compiler')[0];
      const jars = ['org.bouncycastle/bcprov-jdk15to18/1.81', 'com.google.code.gson/gson/2.11.0']
        .map(dep => find('caches/modules-2/files-2.1/' + dep + '/*/*.jar'));
      const cp = [...jars, ...globSync(join(lib, 'kotlin-stdlib-*.jar'))].join(':');
      writeFileSync(join(dir, 'Main.kt'), `
package com.anonymous.households
import java.io.File
fun main(args: Array<String>) {
  for (name in args) {
    val root = File(name).canonicalFile
    val json = File(root, "manifest.json").readText()
    if (runCatching { BundleSignatureVerifier.verify(json) }.getOrNull() == 4) println("preflight " + name)
    if (runCatching { BundleSignatureVerifier.verify(json, root, "1.0.0") }.getOrNull() == 4) println(name)
  }
}`);
      run('java', '-cp', lib + '/*', 'org.jetbrains.kotlin.cli.jvm.K2JVMCompiler', '-no-stdlib', '-no-reflect',
        '-classpath', cp, '-d', 'verify.jar', filename, 'Main.kt');
      result = run('java', '-cp', cp + ':verify.jar', 'com.anonymous.households.MainKt', ...cases);
    }
    const lines = result.trim().split('\n');
    const rejected = ['wrongKey', 'tamper', 'wrongPlatform', 'wrongEnvironment', 'duplicate', 'traversal'];
    assert.deepEqual(lines.filter(line => line.startsWith('preflight ')),
      cases.filter(name => !rejected.includes(name)).map(name => 'preflight ' + name));
    assert.deepEqual(lines.filter(line => !line.startsWith('preflight ')), ['valid']);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
