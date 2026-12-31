import { getVersion } from 'react-native-device-info';
import * as FileSystem from 'expo-file-system/legacy';
import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { isAxiosError } from 'axios';
import { httpService } from '@/modules/common/services/http.service';
import { logger } from '@/modules/common/services/logger.service';
import { requireBundleUpdater } from './native';

export interface LatestBundle {
  environment: string;
  platform: string;
  keyId: string;
  manifestSignature: string;
  bundleSignature: string;
  version: number;
  nativeVersion: string;
  url: string;
  sha256: string;
  size: number;
  assets: BundleAsset[];
}

export interface BundleAsset {
  signature: string;
  path: string;
  url: string;
  sha256: string;
  size: number;
}

export const BUNDLE_UPDATE_SUCCESS_KEY = 'bundle-update-success';

export type BundleUpdateResult =
  | { kind: 'none' }
  | { kind: 'bundle'; latest: LatestBundle }
  | { kind: 'store'; latest: LatestBundle };

function isLatestBundle(value: unknown): value is LatestBundle {
  if (!value || typeof value !== 'object') return false;
  const bundle = value as Record<string, unknown>;
  const isDownloadUrl = (rawUrl: unknown): boolean => {
    if (typeof rawUrl !== 'string') return false;
    try {
      const url = new URL(rawUrl);
      if (url.protocol === 'https:') return true;
      if (url.protocol !== 'http:') return false;
      const host = url.hostname.toLowerCase();
      return host === 'localhost' || host.endsWith('.localhost') || host === '::1' || host === '10.0.2.2'
        || /^127\./.test(host) || /^10\./.test(host) || /^192\.168\./.test(host)
        || /^172\.(1[6-9]|2\d|3[01])\./.test(host);
    } catch {
      return false;
    }
  };
  const isAsset = (asset: unknown): asset is BundleAsset => {
    if (!asset || typeof asset !== 'object') return false;
    const item = asset as Record<string, unknown>;
    return typeof item.path === 'string' && item.path.length > 0 && !item.path.startsWith('/')
      && item.path.split('/').every((segment) => segment.length > 0 && segment !== '.' && segment !== '..')
      && !/[\\%?#\x00]/.test(item.path)
      && typeof item.signature === 'string' && item.signature.length > 0
      && isDownloadUrl(item.url)
      && typeof item.sha256 === 'string' && /^[a-f\d]{64}$/i.test(item.sha256)
      && typeof item.size === 'number' && Number.isInteger(item.size) && item.size >= 0;
  };
  return typeof bundle.version === 'number' && Number.isInteger(bundle.version) && bundle.version >= 0
    && typeof bundle.nativeVersion === 'string' && bundle.nativeVersion.length > 0
    && ['environment', 'platform', 'keyId', 'manifestSignature', 'bundleSignature']
      .every(key => typeof bundle[key] === 'string' && bundle[key].length > 0)
    && isDownloadUrl(bundle.url)
    && typeof bundle.sha256 === 'string' && /^[a-f\d]{64}$/i.test(bundle.sha256)
    && typeof bundle.size === 'number' && Number.isInteger(bundle.size) && bundle.size > 0
    && Array.isArray(bundle.assets) && bundle.assets.every(isAsset);
}

function compareVersions(left: string, right: string): number {
  const parse = (version: string) => version.split(/[.+-]/).map((part) => Number(part) || 0);
  const a = parse(left);
  const b = parse(right);
  for (let i = 0; i < Math.max(a.length, b.length); i += 1) {
    if ((a[i] ?? 0) !== (b[i] ?? 0)) return (a[i] ?? 0) > (b[i] ?? 0) ? 1 : -1;
  }
  return 0;
}

function getRequestErrorDetails(error: unknown) {
  if (isAxiosError(error)) {
    const request = error.request as {
      status?: number;
      response?: unknown;
      responseText?: unknown;
    } | undefined;
    return {
      name: error.name,
      message: error.message,
      code: error.code ?? null,
      status: error.response?.status ?? request?.status ?? null,
      response: error.response?.data ?? request?.response ?? request?.responseText ?? null,
    };
  }

  if (error && typeof error === 'object') {
    const value = error as Record<string, unknown>;
    const response = value.response && typeof value.response === 'object'
      ? value.response as Record<string, unknown>
      : undefined;
    const request = value.request && typeof value.request === 'object'
      ? value.request as Record<string, unknown>
      : undefined;
    return {
      name: typeof value.name === 'string' ? value.name : null,
      message: typeof value.message === 'string' ? value.message : String(error),
      code: typeof value.code === 'string' || typeof value.code === 'number' ? value.code : null,
      status: response?.status ?? value.status ?? request?.status ?? null,
      response: response?.data ?? request?.response ?? request?.responseText ?? null,
    };
  }

  return { name: null, message: String(error), code: null, status: null, response: null };
}

export async function checkForBundleUpdate(): Promise<BundleUpdateResult> {
  if (Platform.OS !== 'android' && Platform.OS !== 'ios') {
    return { kind: 'none' };
  }
  const endpoint = `/bundle/${Platform.OS}/latest`;
  let raw: unknown;
  try {
    raw = await httpService.get<unknown>(endpoint);
  } catch (error) {
    logger.debug({ event: '[BundleUpdate] check:request-failed', endpoint, ...getRequestErrorDetails(error) });
    throw error;
  }
  if (!isLatestBundle(raw)) {
    logger.debug({ event: '[BundleUpdate] check:invalid-response' });
    throw new Error('The bundle update response is invalid.');
  }

  const native = requireBundleUpdater();
  await native.verifyManifest(JSON.stringify(raw));
  const nativeVersion = getVersion();
  if (compareVersions(nativeVersion, raw.nativeVersion) < 0) {
    logger.debug({ event: '[BundleUpdate] check:store-update-required', latestVersion: raw.version });
    return { kind: 'store', latest: raw };
  }

  const state = await native.getState();
  const installedVersion = state.slot === 'embedded'
    ? Number(Constants.expoConfig?.extra?.bundleVersion ?? 1)
    : state.version;
  const result = raw.version > installedVersion ? { kind: 'bundle' as const, latest: raw } : { kind: 'none' as const };
  logger.debug({ event: '[BundleUpdate] check:complete', latestVersion: raw.version, installedVersion, result: result.kind });
  return result;
}

let installing = false;

export async function downloadAndActivateBundle(
  latest: LatestBundle,
  onProgress: (progress: number, downloadedBytes: number, totalBytes: number) => void,
): Promise<void> {
  // Two installs would share the inactive slot and could delete each other's verified files.
  if (installing) throw new Error('A bundle installation is already in progress.');
  installing = true;
  try {
    const manifestJson = JSON.stringify(latest);
    await requireBundleUpdater().verifyManifest(manifestJson);
    await installVerifiedManifest(JSON.parse(manifestJson), manifestJson, onProgress);
  } finally {
    installing = false;
  }
}

async function installVerifiedManifest(
  latest: LatestBundle,
  manifestJson: string,
  onProgress: (progress: number, downloadedBytes: number, totalBytes: number) => void,
): Promise<void> {
  logger.debug({ event: '[BundleUpdate] install:start', platform: Platform.OS, version: latest.version, assetCount: latest.assets.length });
  const native = requireBundleUpdater();
  const current = await native.getState();
  const slot: 'green' | 'blue' = current.slot === 'green' ? 'blue' : 'green';
  if (!FileSystem.documentDirectory) {
    throw new Error('The app bundle directory is unavailable.');
  }
  const root = `${FileSystem.documentDirectory}js-bundles/`;
  const slotDirectory = `${root}${slot}/`;
  await FileSystem.makeDirectoryAsync(root, { intermediates: true });
  await FileSystem.deleteAsync(slotDirectory, { idempotent: true });
  await FileSystem.makeDirectoryAsync(slotDirectory, { intermediates: true });
  const path = `${slotDirectory}main.jsbundle`;

  const totalBytes = latest.size + latest.assets.reduce((sum, asset) => sum + asset.size, 0);
  let completedBytes = 0;
  let lastProgressBucket = -1;
  try {
    const download = FileSystem.createDownloadResumable(
      latest.url,
      path,
      { sessionType: FileSystem.FileSystemSessionType.FOREGROUND },
      (event) => {
        if (event.totalBytesExpectedToWrite > 0) {
          const progress = Math.min(1, (completedBytes + event.totalBytesWritten) / totalBytes);
          onProgress(progress, completedBytes + event.totalBytesWritten, totalBytes);
          const progressBucket = Math.floor(progress * 4);
          if (progressBucket !== lastProgressBucket) {
            lastProgressBucket = progressBucket;
            logger.debug({
              event: '[BundleUpdate] install:progress',
              downloadedBytes: completedBytes + event.totalBytesWritten,
              totalBytes,
            });
          }
        }
      },
    );
    const result = await download.downloadAsync();
    if (!result || result.status < 200 || result.status >= 300) {
      throw new Error('Bundle download failed.');
    }
    completedBytes += latest.size;
    const actualHash = (await native.sha256(path)).toLowerCase();
    if (actualHash !== latest.sha256.toLowerCase()) {
      throw new Error('Downloaded bundle hash does not match.');
    }
    for (const asset of latest.assets) {
      const assetPath = `${slotDirectory}${asset.path}`;
      const parent = assetPath.slice(0, assetPath.lastIndexOf('/') + 1);
      if (parent !== slotDirectory) await FileSystem.makeDirectoryAsync(parent, { intermediates: true });
      const assetDownload = FileSystem.createDownloadResumable(
        asset.url,
        assetPath,
        { sessionType: FileSystem.FileSystemSessionType.FOREGROUND },
        (event) => {
          if (event.totalBytesExpectedToWrite > 0) {
            const progress = Math.min(1, (completedBytes + event.totalBytesWritten) / totalBytes);
            onProgress(progress, completedBytes + event.totalBytesWritten, totalBytes);
          }
        },
      );
      const assetResult = await assetDownload.downloadAsync();
      if (!assetResult || assetResult.status < 200 || assetResult.status >= 300) {
        throw new Error(`Bundle asset download failed: ${asset.path}`);
      }
      const assetHash = (await native.sha256(assetPath)).toLowerCase();
      if (assetHash !== asset.sha256.toLowerCase()) throw new Error(`Bundle asset hash does not match: ${asset.path}`);
      completedBytes += asset.size;
      onProgress(Math.min(1, completedBytes / totalBytes), completedBytes, totalBytes);
    }
    onProgress(1, totalBytes, totalBytes);
    await AsyncStorage.setItem(BUNDLE_UPDATE_SUCCESS_KEY, String(latest.version));
    try {
      await native.activate(slot, path, manifestJson);
      logger.debug({ event: '[BundleUpdate] install:complete', version: latest.version, slot });
    } catch (error) {
      await AsyncStorage.removeItem(BUNDLE_UPDATE_SUCCESS_KEY);
      throw error;
    }
  } catch (error) {
    logger.debug({ event: '[BundleUpdate] install:failed', version: latest.version, error });
    try {
      // Another activation may have claimed this slot while the download was running.
      if ((await native.getState()).slot !== slot) {
        await FileSystem.deleteAsync(slotDirectory, { idempotent: true });
      }
    } catch (cleanupError) {
      logger.debug({ event: '[BundleUpdate] install:cleanup-failed', version: latest.version, cleanupError });
    }
    throw error;
  }
}
