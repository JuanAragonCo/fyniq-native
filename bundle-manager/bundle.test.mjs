import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync, execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

function fixture(t, bundleVersion = 20) {
  const root = mkdtempSync(join(tmpdir(), 'bundle-test-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  writeFileSync(join(root, 'app.json'), JSON.stringify({ expo: { version: '3.0.0', extra: { bundleVersion } } }));
  const manager = join(root, 'bundle-manager');
  mkdirSync(manager);
  for (const name of ['bundle.sh', 'bundle.mjs']) copyFileSync(join(import.meta.dirname, name), join(manager, name));
  writeFileSync(join(root, '.env.development'), 'EXPO_PUBLIC_MODE=dev');
  writeFileSync(join(root, '.env.production'), 'EXPO_PUBLIC_MODE=prod');
  writeFileSync(join(manager, '.env'), [
    'BUNDLE_DEV_ADMIN_TOKEN=fake', 'BUNDLE_DEV_SERVER_URL=https://dev.invalid',
    'BUNDLE_PROD_ADMIN_TOKEN=fake', 'BUNDLE_PROD_SERVER_URL=https://prod.invalid',
  ].join('\n'));
  mkdirSync(join(root, 'node_modules/.bin'), { recursive: true });
  writeFileSync(join(root, 'node_modules/.bin/expo'), [
    '#!/bin/sh', 'set -e', 'test -z "$BUNDLE_DEV_ADMIN_TOKEN"',
    'case "$EXPO_PUBLIC_MODE" in',
    'dev) cmp .env.development .env.local ;;',
    'prod) cmp .env.production .env.local ;;',
    '*) exit 1 ;;',
    'esac',
    'while [ $# -gt 0 ]; do', 'case "$1" in',
    '--platform) platform="$2";;','--bundle-output) file="$2";;','--assets-dest) assets="$2";;',
    'esac', 'shift', 'done', 'echo "$EXPO_PUBLIC_MODE" > "$file"', 'echo "$platform" > "$assets/image"',
    'if [ "$platform" = ios ] && [ -f fail ]; then exit 1; fi',
  ].join('\n'), { mode: 0o755 });
  writeFileSync(join(root, 'mock.mjs'), [
    "import { writeFileSync, existsSync, readFileSync } from 'node:fs';",
    'globalThis.fetch = async (url, {method,headers,body}) => {',
    'writeFileSync("../request", JSON.stringify([url,method,headers.Authorization,body.get("version"),body.get("nativeVersion")]));',
    'writeFileSync("../archive.zip",Buffer.from(await body.get("file").arrayBuffer()));',
    'if (existsSync("../offline")) throw new TypeError("fetch failed", {cause: new Error("ECONNREFUSED")});',
    'if (existsSync("../error")) return new Response(readFileSync("../error"), {status:409});',
    'return new Response(null,{status:201}); };',
  ].join('\n'));
  const run = (...args) => spawnSync(join(manager, 'bundle.sh'), args, {
    cwd: root, encoding: 'utf8', env: { PATH: process.env.PATH, EXPO_PUBLIC_MODE: 'stale',
      NODE_OPTIONS: '--import=' + join(root, 'mock.mjs'), BUNDLE_DEV_ADMIN_TOKEN: 'override' },
  });
  return { root, run };
}

test('default upload sends both exports and restores local configuration', t => {
  const { root, run } = fixture(t);
  const local = join(root, '.env.local');
  writeFileSync(local, 'original');
  const result = run('upload', '1.0.0');
  assert.equal(result.status, 0, result.stderr);
  assert.equal(readFileSync(local, 'utf8'), 'original');
  assert.deepEqual(JSON.parse(readFileSync(join(root, 'request'))),
    ['https://dev.invalid/admin/bundle/upload', 'POST', 'Bearer override', '20', '1.0.0']);
  const extract = path => execFileSync('unzip', ['-p', join(root, 'archive.zip'), path], { encoding: 'utf8' }).trim();
  for (const platform of ['android', 'ios']) {
    assert.equal(extract(platform + '/v20.' + platform + '.bundle'), 'dev');
    assert.equal(extract(platform + '/assets/image'), platform);
  }
});

test('production generation uses app config and writes local metadata', t => {
  const { root, run } = fixture(t, 5);
  const result = run('generate', '2.0.0', 'prod');
  assert.equal(result.status, 0, result.stderr);
  const ios = join(root, 'bundle-manager/public/ios');
  assert.equal(readFileSync(join(ios, 'bundles/v5.ios.bundle'), 'utf8').trim(), 'prod');
  const metadata = JSON.parse(readFileSync(join(ios, 'latest.json')));
  assert.equal(metadata.version, 5);
  assert.equal(metadata.nativeVersion, '2.0.0');
  assert.equal(existsSync(join(root, '.env.local')), false);
});

test('invalid arguments, unattended production and failed builds prevent upload', t => {
  const { root, run } = fixture(t);
  assert.notEqual(run('upload').status, 0);
  assert.notEqual(run('upload', '20', '1.0.0').status, 0);
  assert.notEqual(run('upload', '20').status, 0);
  assert.notEqual(run('upload', '1.0.0', 'qa').status, 0);
  assert.match(run('upload', '1.0.0', 'prod').stderr, /interactive/);
  writeFileSync(join(root, '.env.local'), 'original');
  writeFileSync(join(root, 'fail'), '');
  assert.notEqual(run('upload', '1.0.0').status, 0);
  assert.equal(existsSync(join(root, 'request')), false);
  assert.equal(readFileSync(join(root, '.env.local'), 'utf8'), 'original');
  assert.equal(existsSync(join(root, 'bundle-manager/public/.build-lock')), false);
});

test('invalid bundle versions fail before building', t => {
  const { root, run } = fixture(t);
  for (const bundleVersion of [undefined, -1, 1.5, '20', Number.MAX_SAFE_INTEGER + 1]) {
    writeFileSync(join(root, 'app.json'), JSON.stringify({ expo: { extra: { bundleVersion } } }));
    const result = run('upload', '1.0.0');
    assert.equal(result.status, 1);
    assert.match(result.stderr, /expo\.extra\.bundleVersion/);
    assert.equal(existsSync(join(root, 'bundle-manager/public')), false);
  }
});

test('failed uploads report details on stdout and redact the token', t => {
  const { root, run } = fixture(t);
  for (const [body, expected] of [
    ['{"error":"duplicate"}', 'HTTP 409)\n{\n  "error": "duplicate"\n}'],
    ['Rejected Bearer override', 'HTTP 409)\nRejected Bearer [redacted]'],
    ['', 'Upload failed (HTTP 409)\n'],
    [null, 'fetch failed: ECONNREFUSED'],
  ]) {
    writeFileSync(join(root, body === null ? 'offline' : 'error'), body ?? '');
    const result = run('upload', '1.0.0');
    assert.equal(result.status, 1);
    assert.ok(result.stdout.includes(expected), result.stdout);
    assert.doesNotMatch(result.stdout + result.stderr, /override|Upload successful/);
    assert.doesNotMatch(result.stderr, /Upload failed/);
  }
});
