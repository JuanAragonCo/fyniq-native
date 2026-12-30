import { createHash } from 'node:crypto';
import { createServer } from 'node:http';
import { readdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(root, 'public');
const port = Number(process.env.PORT ?? 8787);
const host = process.env.HOST ?? '0.0.0.0';
const responseDelayMs = Math.max(0, Number(process.env.BUNDLE_TEST_RESPONSE_DELAY_MS ?? 500));
const lanBaseUrl = process.env.BUNDLE_TEST_BASE_URL ?? `http://192.168.1.37:${port}`;
const publicBaseUrls = {
  android: (process.env.BUNDLE_TEST_ANDROID_BASE_URL ?? lanBaseUrl).replace(/\/$/, ''),
  ios: (process.env.BUNDLE_TEST_IOS_BASE_URL ?? lanBaseUrl).replace(/\/$/, ''),
};

async function latestInfo(platform) {
  if (platform !== 'android' && platform !== 'ios') throw new Error('Unsupported platform');
  const platformDir = path.join(publicDir, platform);
  const latest = JSON.parse(await readFile(path.join(platformDir, 'latest.json'), 'utf8'));
  const bundlePath = path.join(platformDir, 'bundles', latest.file);
  const assetDirectory = latest.assetDirectory ?? `assets-v${latest.version}`;
  return {
    latest,
    bundlePath,
    assetRoot: path.join(platformDir, assetDirectory),
  };
}

async function latestBundle(platform) {
  const { latest, bundlePath, assetRoot } = await latestInfo(platform);
  const bundle = await readFile(bundlePath);
  const assetFiles = [];
  async function collectAssets(directory, prefix = '') {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const relativePath = prefix ? `${prefix}/${entry.name}` : entry.name;
      const fullPath = path.join(directory, entry.name);
      if (entry.isDirectory()) {
        await collectAssets(fullPath, relativePath);
      } else if (entry.isFile()) {
        const contents = await readFile(fullPath);
        assetFiles.push({
          path: relativePath,
          url: `${publicBaseUrls[platform]}/bundle/${platform}/assets/${relativePath.split('/').map(encodeURIComponent).join('/')}`,
          sha256: createHash('sha256').update(contents).digest('hex'),
          size: contents.length,
        });
      }
    }
  }
  await collectAssets(assetRoot);
  return {
    version: latest.version,
    nativeVersion: latest.nativeVersion,
    url: `${publicBaseUrls[platform]}/bundle/${platform}/latest.bundle`,
    sha256: createHash('sha256').update(bundle).digest('hex'),
    size: bundle.length,
    assets: assetFiles,
    bundlePath,
    assetRoot,
  };
}

async function waitBeforeServing() {
  if (responseDelayMs === 0) return;
  await new Promise((resolve) => setTimeout(resolve, responseDelayMs));
}

createServer(async (request, response) => {
  if (request.method !== 'GET') {
    console.warn('[BundleUpdateServer] method-not-allowed', { method: request.method, url: request.url });
    response.writeHead(405, { Allow: 'GET' }).end();
    return;
  }

  const route = request.url?.match(/^\/bundle\/(android|ios)\/(latest(?:\.bundle)?)$/);
  if (route?.[2] === 'latest') {
    try {
      const { bundlePath, ...metadata } = await latestBundle(route[1]);
      response.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      response.end(JSON.stringify(metadata, null, 2));
    } catch (error) {
      console.error('[BundleUpdateServer] metadata:failed', { platform: route[1], error });
      response.writeHead(503, { 'Content-Type': 'application/json' });
      response.end(JSON.stringify({ error: `Bundle missing for ${route[1]}. Generate it with npm run bundle:generate -- <version> <native-version>.` }));
    }
    return;
  }

  if (route?.[2] === 'latest.bundle') {
    try {
      const { bundlePath } = await latestBundle(route[1]);
      const bundle = await readFile(bundlePath);
      await waitBeforeServing();
      response.writeHead(200, {
        'Content-Type': 'application/javascript; charset=utf-8',
        'Content-Length': bundle.length,
        'Cache-Control': 'no-store',
      });
      response.end(bundle);
    } catch (error) {
      console.error('[BundleUpdateServer] bundle:failed', { platform: route[1], error });
      response.writeHead(404, { 'Content-Type': 'text/plain' }).end(`Generate the ${route[1]} bundle with npm run bundle:generate -- <version> <native-version>.`);
    }
    return;
  }

  const assetRoute = request.url?.match(/^\/bundle\/(android|ios)\/assets\/(.+)$/);
  if (assetRoute) {
    try {
      const { assetRoot } = await latestInfo(assetRoute[1]);
      const relativePath = decodeURIComponent(assetRoute[2]);
      const assetPath = path.resolve(assetRoot, relativePath);
      if (!assetPath.startsWith(`${path.resolve(assetRoot)}${path.sep}`)) throw new Error('Invalid asset path');
      const asset = await readFile(assetPath);
      await waitBeforeServing();
      const extension = path.extname(assetPath).toLowerCase();
      const contentType = extension === '.png' ? 'image/png'
        : extension === '.jpg' || extension === '.jpeg' ? 'image/jpeg'
        : extension === '.webp' ? 'image/webp'
        : extension === '.ttf' ? 'font/ttf'
        : extension === '.otf' ? 'font/otf'
        : 'application/octet-stream';
      response.writeHead(200, { 'Content-Type': contentType, 'Content-Length': asset.length, 'Cache-Control': 'no-store' });
      response.end(asset);
    } catch (error) {
      console.error('[BundleUpdateServer] asset:failed', { platform: assetRoute[1], assetPath: assetRoute[2], error });
      response.writeHead(404, { 'Content-Type': 'text/plain' }).end('Bundle asset not found.');
    }
    return;
  }

  response.writeHead(404, { 'Content-Type': 'application/json' });
  console.warn('[BundleUpdateServer] route-not-found', { url: request.url });
  response.end(JSON.stringify({ error: 'Not found' }));
}).listen(port, host, () => {
  console.log(`Bundle test server listening on http://${host}:${port}`);
  console.log(`Android metadata: ${publicBaseUrls.android}/bundle/android/latest`);
  console.log(`iOS metadata: ${publicBaseUrls.ios}/bundle/ios/latest`);
  console.log('Override device download hosts with BUNDLE_TEST_ANDROID_BASE_URL or BUNDLE_TEST_IOS_BASE_URL.');
});
