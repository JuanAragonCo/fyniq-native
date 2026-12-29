import type { TurboModule } from 'react-native';
import { TurboModuleRegistry } from 'react-native';

export interface Spec extends TurboModule {
  getState(): Promise<{ slot: string; version: number }>;
  sha256(path: string): Promise<string>;
  activate(slot: string, path: string, version: number): Promise<void>;
}

export default TurboModuleRegistry.get<Spec>('NativeBundleUpdater');
