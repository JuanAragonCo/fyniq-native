import { Platform } from 'react-native';
import NativeBundleUpdater from './NativeBundleUpdater';

export interface BundleUpdateNativeModule {
  getState(): Promise<{ slot: 'green' | 'blue' | 'embedded'; version: number }>;
  sha256(path: string): Promise<string>;
  verifyManifest(manifestJson: string): Promise<void>;
  activate(slot: 'green' | 'blue', path: string, manifestJson: string): Promise<void>;
}

export function requireBundleUpdater(): BundleUpdateNativeModule {
  if (Platform.OS === 'web' || !NativeBundleUpdater) {
    throw new Error('Bundle updates are available only in the native app.');
  }
  return NativeBundleUpdater as BundleUpdateNativeModule;
}
