import { beforeEach, expect, it, jest } from '@jest/globals';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import { useIsFocused } from 'expo-router';
import { AppState } from 'react-native';
import { wallet, WalletExpense } from '@/modules/payments/wallet';
import { useWalletReview } from './wallet-review';

jest.mock('expo-router', () => ({ useIsFocused: jest.fn() }));
jest.mock('@/modules/payments/wallet', () => ({
  wallet: { list: jest.fn(), remove: jest.fn(), setOwner: jest.fn() }
}));
jest.mock('../common/common-sheet', () => ({}));
jest.mock('../common/ui/Text', () => ({}));
jest.mock('@/modules/common/theme/use-app-theme', () => ({}));

const store = jest.mocked(wallet!);
let rows: WalletExpense[];
beforeEach(() => {
  AppState.currentState = 'active';
  jest.clearAllMocks();
  jest.mocked(useIsFocused).mockReturnValue(true);
  rows = ['a', 'b'].map(id => ({ id, merchant: 'Cafe', amount: '12.50', capturedAt: 1 }));
  store.list.mockImplementation(async () => rows);
  store.remove.mockImplementation(async (_, id) => { rows = rows.filter(row => row.id !== id); });
});

async function open() {
  const { result } = renderHook(() => useWalletReview('owner', true));
  await waitFor(() => expect(result.current.prompt?.count).toBe(2));
  return result;
}

it('ignores one purchase and keeps a second identical purchase', async () => {
  const result = await open();
  await act(async () => { await result.current.prompt!.ignore(); });
  expect(store.remove).toHaveBeenCalledWith('owner', 'a');
  expect(result.current.prompt).toMatchObject({ position: 2, count: 2, row: { id: 'b' } });
});

it('defers the queue on cancellation without deleting the draft', async () => {
  const result = await open();
  act(() => result.current.prompt!.create());
  expect(result.current.draft?.id).toBe('a');
  await act(async () => { result.current.onClose(); });
  expect(result.current.prompt).toBeUndefined();
  expect(store.remove).not.toHaveBeenCalled();
});

it('advances after saving and closing the payment sheet', async () => {
  const result = await open();
  act(() => result.current.prompt!.create());
  await act(async () => { await result.current.onSaved(result.current.draft!); });
  await act(async () => { result.current.onClose(); });
  expect(result.current.prompt).toMatchObject({ position: 2, count: 2, row: { id: 'b' } });
});

it('offers cleanup only after a successful payment and failed deletion', async () => {
  const result = await open();
  store.remove.mockRejectedValueOnce(new Error('busy'));
  act(() => result.current.prompt!.create());
  await act(async () => { await result.current.onSaved(result.current.draft!); });
  await act(async () => { result.current.onClose(); });
  expect(result.current.prompt?.paid).toBe(true);
  await act(async () => { await result.current.prompt!.ignore(); });
  expect(result.current.prompt).toMatchObject({ position: 2, count: 2, row: { id: 'b' } });
});

it('does not expose the previous account while loading another inbox', async () => {
  store.list.mockImplementation(async owner => owner === 'owner' ? rows : []);
  const { result, rerender } = renderHook((owner: string) => useWalletReview(owner, true),
    { initialProps: 'owner' });
  await waitFor(() => expect(result.current.prompt?.count).toBe(2));
  await act(async () => { rerender('other'); });
  expect(result.current.prompt).toBeUndefined();
  await waitFor(() => expect(store.list).toHaveBeenCalledWith('other'));
  expect(result.current.prompt).toBeUndefined();
});

it('waits for dashboard focus and hides review on blur', async () => {
  const focus = jest.mocked(useIsFocused);
  focus.mockReturnValue(false);
  const { result, rerender } = renderHook(() => useWalletReview('owner', true));
  expect(store.list).not.toHaveBeenCalled();
  focus.mockReturnValue(true);
  rerender(undefined);
  await waitFor(() => expect(result.current.prompt?.count).toBe(2));
  focus.mockReturnValue(false);
  rerender(undefined);
  expect(result.current.prompt).toBeUndefined();
});
