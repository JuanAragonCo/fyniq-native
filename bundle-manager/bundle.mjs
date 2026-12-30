import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  copyFileSync, existsSync, mkdirSync, mkdtempSync, openAsBlob, readFileSync,
  renameSync, rmSync, statSync, writeFileSync,
} from 'node:fs';
import { join, resolve } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { parseEnv } from 'node:util';

const manager = import.meta.dirname;
const root = resolve(manager, '..');
const output = join(manager, 'public');
const local = join(root, '.env.local');
const platforms = ['android', 'ios'];
const [action, nativeVersion, environment = 'dev', ...extra] = process.argv.slice(2);
const upload = action === 'upload';
const source = environment === 'prod' ? '.env.production' : '.env.development';
const controller = new AbortController();
const { signal } = controller;
for (const name of ['SIGINT', 'SIGTERM', 'SIGHUP']) {
  process.on(name, () => controller.abort(new Error('Interrupted')));
}

function run(command, args, cwd, env) {
  signal.throwIfAborted();
  return new Promise((accept, reject) => {
    const child = spawn(command, args, { cwd, env, stdio: 'inherit' });
    const stop = () => child.kill('SIGTERM');
    signal.addEventListener('abort', stop, { once: true });
    child.on('error', reject);
    child.on('close', code => {
      signal.removeEventListener('abort', stop);
      if (signal.aborted) reject(signal.reason);
      else if (code !== 0) reject(new Error(command + ' failed with status ' + code));
      else accept();
    });
  });
}

function destination() {
  const file = join(manager, '.env');
  const settings = { ...(existsSync(file) ? parseEnv(readFileSync(file, 'utf8')) : {}), ...process.env };
  const prefix = 'BUNDLE_' + environment.toUpperCase();
  const base = settings[prefix + '_SERVER_URL']?.trim();
  const token = settings[prefix + '_ADMIN_TOKEN']?.trim();
  if (!base || !token) throw new Error('Set ' + prefix + '_SERVER_URL and ' + prefix + '_ADMIN_TOKEN');
  if (!URL.canParse(base)) throw new Error('Invalid server URL');
  const url = new URL(base);
  if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || url.search || url.hash)
    throw new Error('Expected an HTTP(S) base URL without credentials, query or fragment');
  if (environment === 'prod' && url.protocol !== 'https:') throw new Error('Production requires HTTPS');
  url.pathname = url.pathname.replace(/\/+$/, '') + '/admin/bundle/upload';
  return { url, token };
}

async function confirmProduction() {
  if (!process.stdin.isTTY) throw new Error('Production uploads require an interactive terminal');
  const terminal = createInterface({ input: process.stdin, output: process.stdout });
  const cancel = () => controller.abort(new Error('Production upload cancelled'));
  terminal.on('SIGINT', cancel);
  terminal.on('close', cancel);
  try {
    const answer = await terminal.question('Type "prod" to confirm production upload: ', { signal });
    if (answer !== 'prod') throw new Error('Production upload cancelled');
  } finally {
    terminal.off('close', cancel);
    terminal.close();
  }
}

function bundleName(platform, version) {
  return 'v' + version + '.' + platform + '.bundle';
}

async function generate(stage, version) {
  const app = join(root, source);
  const env = { ...process.env };
  for (const key of Object.keys(env)) {
    if (/^(EXPO_PUBLIC_|BUNDLE_|EXPO_NO_CLIENT_ENV_VARS)/.test(key)) delete env[key];
  }
  const backup = join(root, '.env.bundle-backup.local');
  if (existsSync(backup)) throw new Error('Recover .env.bundle-backup.local before continuing');
  const hadLocal = existsSync(local);
  if (hadLocal) renameSync(local, backup);
  try {
    copyFileSync(app, local);
    // Expo release exports otherwise load production defaults even for a dev upload.
    Object.assign(env, parseEnv(readFileSync(local, 'utf8')), { EXPO_NO_DOTENV: '1', NODE_ENV: 'production' });
    for (const platform of platforms) {
      const dir = join(stage, platform);
      const assets = join(dir, 'assets');
      const bundle = join(dir, bundleName(platform, version));
      mkdirSync(assets, { recursive: true });
      await run(join(root, 'node_modules/.bin/expo'), [
        'export:embed', '--platform', platform, '--dev', 'false', '--bytecode',
        '--reset-cache', '--bundle-output', bundle, '--assets-dest', assets,
      ], root, env);
      if (!statSync(bundle).size || !statSync(assets).isDirectory())
        throw new Error('Invalid export for ' + platform);
    }
  } finally {
    if (hadLocal) renameSync(backup, local);
    else rmSync(local, { force: true });
  }
}

function publishLocal(stage, version) {
  for (const platform of platforms) {
    const dir = join(output, platform);
    const file = bundleName(platform, version);
    const assetDirectory = 'assets-v' + version;
    const bundle = join(stage, platform, file);
    const sha256 = createHash('sha256').update(readFileSync(bundle)).digest('hex');
    mkdirSync(join(dir, 'bundles'), { recursive: true });
    renameSync(bundle, join(dir, 'bundles', file));
    rmSync(join(dir, assetDirectory), { recursive: true, force: true });
    renameSync(join(stage, platform, 'assets'), join(dir, assetDirectory));
    const metadata = { version, nativeVersion, file, assetDirectory, sha256 };
    const temp = join(stage, 'latest.json');
    writeFileSync(temp, JSON.stringify(metadata, null, 2) + '\n');
    renameSync(temp, join(dir, 'latest.json'));
  }
}

class UploadError extends Error {}

async function send(stage, version, { url, token }) {
  const name = 'bundle-v' + version + '-native-' + nativeVersion + '-' + environment + '.zip';
  const archive = join(stage, name);
  await run('zip', ['-qr', archive, ...platforms], stage);
  await run('unzip', ['-tqq', archive], stage);
  const form = new FormData();
  form.set('file', await openAsBlob(archive, { type: 'application/zip' }), name);
  form.set('version', String(version));
  form.set('nativeVersion', nativeVersion);
  let response;
  let detail;
  try {
    response = await fetch(url, {
      method: 'POST', headers: { Authorization: 'Bearer ' + token },
      body: form, redirect: 'error', signal,
    });
    if (response.ok) {
      await response.body?.cancel();
      return;
    }
    detail = (await response.text()).trim();
    if (detail) {
      try {
        detail = JSON.stringify(JSON.parse(detail), null, 2);
      } catch {
        // Keep non-JSON error bodies as plain text.
      }
    }
  } catch (error) {
    detail = [error.message, error.cause?.message].filter(Boolean).join(': ');
  }
  const status = response ? ' (HTTP ' + response.status + ')' : '';
  const message = 'Upload failed' + status + (detail ? '\n' + detail : '');
  throw new UploadError(message.replaceAll(token, '[redacted]'));
}

async function main() {
  if ((!upload && action !== 'generate') || extra.length || !['dev', 'prod'].includes(environment)
      || !/^\d+\.\d+\.\d+$/.test(nativeVersion)) {
    throw new Error('Usage: bundle.sh generate|upload <native-version X.Y.Z> [dev|prod]');
  }
  const config = JSON.parse(readFileSync(join(root, 'app.json'), 'utf8'));
  const version = config?.expo?.extra?.bundleVersion;
  if (!Number.isSafeInteger(version) || version < 0) {
    throw new Error('Expected expo.extra.bundleVersion in app.json to be a non-negative safe integer');
  }
  if (!statSync(join(root, source)).isFile()) throw new Error('Missing ' + source);
  const target = upload && destination();
  console.log(action, 'Android and iOS bundle', version, 'minimum native', nativeVersion, environment, source);
  if (upload) console.log('Destination:', target.url.href);
  if (upload && environment === 'prod') await confirmProduction();

  mkdirSync(output, { recursive: true });
  const lock = join(output, '.build-lock');
  mkdirSync(lock);
  try {
    const stage = mkdtempSync(join(lock, 'build-'));
    await generate(stage, version);
    if (upload) await send(stage, version, target);
    else publishLocal(stage, version);
    console.log(upload ? 'Upload successful' : 'Local bundles ready');
  } finally {
    rmSync(lock, { recursive: true, force: true });
  }
}

main().catch(error => {
  if (error instanceof UploadError) console.log(error.message);
  else console.error(error.message);
  process.exitCode = 1;
});
