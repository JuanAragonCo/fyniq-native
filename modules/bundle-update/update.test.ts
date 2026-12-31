import { beforeEach, expect, it, jest } from '@jest/globals';
import * as FileSystem from 'expo-file-system/legacy';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { httpService } from '@/modules/common/services/http.service';
import { BundleUpdateNativeModule, requireBundleUpdater } from './native';
import { BUNDLE_UPDATE_SUCCESS_KEY, checkForBundleUpdate, downloadAndActivateBundle } from './update';

jest.mock('@/modules/common/services/http.service', () => ({ httpService: { get: jest.fn() } }));
jest.mock('@/modules/common/services/logger.service', () => ({ logger: { debug: jest.fn() } }));
jest.mock('react-native-device-info', () => ({ getVersion: () => '1.0.0' }));
jest.mock('@react-native-async-storage/async-storage', () => ({ setItem: jest.fn(), removeItem: jest.fn() }));
jest.mock('expo-file-system/legacy', () => ({
  documentDirectory: 'file:///documents/',
  FileSystemSessionType: { FOREGROUND: 0 },
  makeDirectoryAsync: jest.fn(),
  deleteAsync: jest.fn(),
  createDownloadResumable: jest.fn(() => ({ downloadAsync: async () => ({ status: 200 }) })),
}));
jest.mock('./native', () => ({ requireBundleUpdater: jest.fn() }));

const latest = {
  environment: 'prod', platform: 'ios', keyId: 'dev', nativeVersion: '1.0.0', version: 4,
  size: 5, sha256: 'a'.repeat(64), url: 'https://example.org/bundle', assets: [],
  bundleSignature: 'signed', manifestSignature: 'signed', extraSignedField: true,
};
const native: jest.Mocked<BundleUpdateNativeModule> = {
  getState: jest.fn<BundleUpdateNativeModule['getState']>().mockResolvedValue({ slot: 'blue', version: 3 }),
  verifyManifest: jest.fn<BundleUpdateNativeModule['verifyManifest']>(),
  sha256: jest.fn<BundleUpdateNativeModule['sha256']>().mockResolvedValue(latest.sha256),
  activate: jest.fn<BundleUpdateNativeModule['activate']>(),
};

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(requireBundleUpdater).mockReturnValue(native);
  jest.mocked(httpService.get).mockResolvedValue(latest);
});

it('authenticates signed metadata before checking installed state', async () => {
  native.verifyManifest.mockRejectedValueOnce(new Error('invalid signature'));
  await expect(checkForBundleUpdate()).rejects.toThrow('invalid signature');
  expect(native.verifyManifest).toHaveBeenCalledWith(JSON.stringify(latest));
  expect(native.getState).not.toHaveBeenCalled();
});

it('rejects an invalid manifest before touching the inactive slot', async () => {
  native.verifyManifest.mockRejectedValueOnce(new Error('invalid signature'));
  await expect(downloadAndActivateBundle(latest, jest.fn())).rejects.toThrow('invalid signature');
  expect(FileSystem.deleteAsync).not.toHaveBeenCalled();
  expect(FileSystem.createDownloadResumable).not.toHaveBeenCalled();
});

it('passes the complete manifest and cleans up only the inactive slot on rejection', async () => {
  native.activate.mockRejectedValueOnce(new Error('invalid bundle'));
  await expect(downloadAndActivateBundle(latest, jest.fn())).rejects.toThrow('invalid bundle');
  const slot = 'file:///documents/js-bundles/green/';
  expect(native.activate).toHaveBeenCalledWith('green', slot + 'main.jsbundle', JSON.stringify(latest));
  expect(AsyncStorage.removeItem).toHaveBeenCalledWith(BUNDLE_UPDATE_SUCCESS_KEY);
  expect(jest.mocked(FileSystem.deleteAsync).mock.calls.map(([path]) => path)).toEqual([slot, slot]);
});

it('preserves a slot that became active while the install was running', async () => {
  native.getState.mockResolvedValueOnce({ slot: 'embedded', version: 0 })
    .mockResolvedValueOnce({ slot: 'green', version: 3 });
  native.activate.mockRejectedValueOnce(new Error('Cannot replace the active slot'));
  await expect(downloadAndActivateBundle(latest, jest.fn())).rejects.toThrow('Cannot replace the active slot');
  expect(FileSystem.deleteAsync).toHaveBeenCalledTimes(1);
  expect(AsyncStorage.removeItem).toHaveBeenCalledWith(BUNDLE_UPDATE_SUCCESS_KEY);
});

it('installs into blue when green was recovered after a container move', async () => {
  native.getState.mockResolvedValueOnce({ slot: 'green', version: 2 });
  await downloadAndActivateBundle(latest, jest.fn());
  expect(native.activate).toHaveBeenCalledWith('blue', 'file:///documents/js-bundles/blue/main.jsbundle', JSON.stringify(latest));
});
