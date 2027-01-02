import { NativeEventEmitter, NativeModules, Platform } from 'react-native';

export interface WalletExpense {
  id: string;
  merchant: string;
  amount: string;
  capturedAt: number;
}

interface WalletInbox {
  setOwner(owner: string): void;
  list(owner: string): Promise<WalletExpense[]>;
  remove(owner: string, id: string): Promise<void>;
  addListener(name: string): void;
  removeListeners(count: number): void;
}

// Older installed binaries can still receive a JS bundle update.
export const wallet: WalletInbox | undefined =
  Platform.OS === 'ios' ? NativeModules.WalletInbox : undefined;
export const walletEvents = wallet && new NativeEventEmitter(wallet);
