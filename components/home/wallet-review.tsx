import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, AppState, Pressable, View } from 'react-native';
import { useIsFocused } from 'expo-router';
import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';
import { wallet, walletEvents, WalletExpense } from '@/modules/payments/wallet';
import { formatPrice } from '@/modules/common/utils/format';
import { CommonSheet } from '../common/common-sheet';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { useAppTheme } from '@/modules/common/theme/use-app-theme';
import { themeColorValue } from '@/modules/common/theme/themes';
import { appStyle, typographyStyle } from '@/modules/common/consts/style';
import { Text } from '../common/ui/Text';

// Retry only local cleanup if a payment has already been accepted.
const saved = new Set<string>();

export function useWalletReview(owner: string | undefined, ready: boolean) {
  const focused = useIsFocused();
  const [active, setActive] = useState(AppState.currentState === 'active');
  const [deferred, setDeferred] = useState(false);
  const [revision, refresh] = useState(0);
  const [inbox, setInbox] = useState<{ owner: string; rows: WalletExpense[]; reviewed: number }>();
  const queue = inbox?.owner === owner ? inbox?.rows ?? [] : [];
  const reviewed = inbox?.reviewed ?? 0;
  const [draft, setDraft] = useState<WalletExpense>();
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const completed = useRef(false);
  const resolving = useRef(false);

  useEffect(() => {
    if (!wallet || !owner) return;
    wallet.setOwner(owner);
    setActive(AppState.currentState === "active");
    setInbox(undefined);
    setFailed(false);
    setDeferred(false);
    setDraft(undefined);
    const state = AppState.addEventListener('change', next => {
      setActive(next === 'active');
      if (next === 'background') setDeferred(false);
    });
    const event = walletEvents?.addListener('WalletInboxChanged', () => refresh(n => n + 1));
    return () => { state.remove(); event?.remove(); };
  }, [owner]);

  const enabled = !!owner && ready && focused && active && !deferred && !draft;
  useEffect(() => {
    if (!wallet || !owner || !enabled || busy) return;
    let stale = false;
    wallet.list(owner).then(rows => {
      if (!stale) setInbox(previous => ({
        owner, rows,
        reviewed: previous?.owner === owner && previous.rows.length && rows.length ? previous.reviewed : 0
      }));
    }).catch(() => console.warn('Could not read Wallet inbox'));
    return () => { stale = true; };
  }, [owner, enabled, revision, busy]);

  const current = enabled ? queue[0] : undefined;
  async function resolve(row: WalletExpense) {
    if (!wallet || !owner || resolving.current) return;
    resolving.current = true;
    setBusy(true);
    try {
      await wallet.remove(owner, row.id);
      saved.delete(row.id);
      setInbox(previous => previous?.owner === owner
        ? { owner, reviewed: previous.reviewed + 1, rows: previous.rows.filter(r => r.id !== row.id) }
        : previous);
      setFailed(false);
    } catch {
      setFailed(true);
    } finally {
      resolving.current = false;
      setBusy(false);
    }
  }

  return {
    draft,
    onSaved: async (row: WalletExpense) => {
      completed.current = true;
      saved.add(row.id);
      await resolve(row);
    },
    onClose: () => {
      if (draft && !completed.current) {
        setDeferred(true);
        setInbox(undefined);
      }
      setDraft(undefined);
    },
    prompt: current && {
      row: current, count: reviewed + queue.length, position: reviewed + 1, busy, failed, paid: saved.has(current.id),
      dismiss: () => {
        setDeferred(true);
        setInbox(undefined);
      },
      create: () => { completed.current = false; setDraft(current); },
      ignore: () => resolve(current)
    }
  };
}

type Props = NonNullable<ReturnType<typeof useWalletReview>['prompt']> & { household: string };

const metrics = appStyle.size.bundleUpdate;

export function WalletReview({ row, household, count, position, busy, failed, paid, dismiss, create, ignore }: Props) {
  const { t } = useTranslation('common', { keyPrefix: 'wallet' });
  const { colors } = useAppTheme();
  const date = dayjs(row.capturedAt).format('D MMMM YYYY');

  return (
    <CommonSheet presentation="modal" modalLayout="compact" enablePanDownToClose={!busy} onDismiss={busy ? undefined : dismiss}>
      <View style={{ gap: metrics.sectionSpacing }}>
        <View className="flex-row items-center gap-card">
          <View style={{
            width: metrics.iconContainer, height: metrics.iconContainer, borderRadius: metrics.iconContainerRadius,
            alignItems: 'center', justifyContent: 'center', backgroundColor: themeColorValue(colors.secondary)
          }}>
            <Svg width={31} height={31} viewBox="0 0 32 32" accessible={false}>
              <Path d="M4 7L22 3.5Q26 3 26 7Z" fill={colors.accentColor} />
              <Rect x={2} y={8} width={28} height={21} rx={5} fill={colors.accentColor} />
              <Circle cx={23} cy={18.5} r={2} fill={themeColorValue(colors.secondary)} />
            </Svg>
          </View>
          <View style={{ flex: 1, gap: appStyle.spacing.xs }}>
            <Text style={[typographyStyle('eyebrow'), { color: colors.accentColor }]}>
              {count > 1 ? t('progress', { position, count }) : t('source')}
            </Text>
            <Text accessibilityRole="header" style={[typographyStyle('sheetTitle'), { color: themeColorValue(colors.foreground) }]}>
              {t(paid ? 'savedTitle' : 'title')}
            </Text>
            {!paid && (
              <Text style={[typographyStyle('caption'), { color: themeColorValue(colors.mutedForeground) }]}>
                {t('destination', { household })}
              </Text>
            )}
          </View>
        </View>
        <View className="items-center gap-xs">
          <Text className="text-center text-accent font-bold" style={{ fontSize: 36, lineHeight: 44 }}
            numberOfLines={1} adjustsFontSizeToFit accessibilityLiveRegion="polite">
            {formatPrice(Number(row.amount))}
          </Text>
          <Text className="text-center font-semibold" style={{ fontSize: 18, lineHeight: 24 }}>
            {row.merchant.trim() || t('unknown')}
          </Text>
          <Text className="text-caption leading-caption text-muted-foreground">{date}</Text>
        </View>
        <View className="gap-xs">
          {(failed || paid) && <Text accessibilityRole="alert" className="text-center text-destructive">
            {t(paid ? 'saved' : 'error')}
          </Text>}
          <Pressable accessibilityRole="button" accessibilityState={{ busy, disabled: busy }}
            accessibilityLabel={t(paid ? 'retry' : 'create')} disabled={busy} onPress={paid ? ignore : create}
            className="bg-accent items-center justify-center px-card py-sm active:opacity-80"
            style={{ minHeight: metrics.actionHeight, borderRadius: metrics.actionRadius }}>
            {busy ? <ActivityIndicator color={themeColorValue(colors.accentForeground)} /> :
              <Text className="text-center text-accent-foreground" style={typographyStyle('value')}>
                {t(paid ? 'retry' : 'create')}
              </Text>}
          </Pressable>
          {!paid && <Pressable accessibilityRole="button" disabled={busy} onPress={ignore}
            className="items-center justify-center active:opacity-70" style={{ minHeight: 44 }}>
            <Text className="text-center text-muted-foreground font-medium">{t('ignore')}</Text>
          </Pressable>}
        </View>
      </View>
    </CommonSheet>
  );
}
