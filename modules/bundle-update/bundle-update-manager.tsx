import BottomSheet, { BottomSheetView } from '@gorhom/bottom-sheet';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Linking, Platform, Pressable, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CommonSheet } from '@/components/common/common-sheet';
import { Text } from '@/components/common/ui/Text';
import { useAppTheme } from '@/modules/common/theme/use-app-theme';
import { themeColorValue } from '@/modules/common/theme/themes';
import { notificationService } from '@/modules/common/services/notification.service';
import { logger } from '@/modules/common/services/logger.service';
import { BUNDLE_UPDATE_SUCCESS_KEY, checkForBundleUpdate, downloadAndActivateBundle, LatestBundle } from './update';

type UpdateState = { type: 'bundle'; latest: LatestBundle } | { type: 'store'; latest: LatestBundle } | null;

export function BundleUpdateManager() {
  const sheet = useRef<BottomSheet>(null);
  const checking = useRef(false);
  const insets = useSafeAreaInsets();
  const { colors } = useAppTheme();
  const foreground = themeColorValue(colors.foreground);
  const mutedForeground = themeColorValue(colors.mutedForeground);
  const [update, setUpdate] = useState<UpdateState>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [downloadedBytes, setDownloadedBytes] = useState(0);
  const [totalBytes, setTotalBytes] = useState(0);
  const [error, setError] = useState(false);
  const expandForProgress = progress !== null || error;

  const formatMegabytes = (bytes: number) => `${(bytes / 1_000_000).toFixed(1)} MB`;

  const check = useCallback(async () => {
    if (checking.current || progress !== null) return;
    checking.current = true;
    try {
      const result = await checkForBundleUpdate();
      if (result.kind === 'none') return;
      setUpdate({ type: result.kind, latest: result.latest });
      requestAnimationFrame(() => {
        sheet.current?.expand();
      });
    } catch (cause) {
      logger.debug({ event: '[BundleUpdate] ui:check-failed', cause });
    } finally {
      checking.current = false;
    }
  }, [progress]);

  useEffect(() => {
    void AsyncStorage.getItem(BUNDLE_UPDATE_SUCCESS_KEY).then(async (version) => {
      if (!version) return;
      await AsyncStorage.removeItem(BUNDLE_UPDATE_SUCCESS_KEY);
      notificationService.success({ text1: 'Update successful', text2: `Version ${version} is now active.` });
    }).catch((cause) => logger.debug({ event: '[BundleUpdate] ui:success-marker-read-failed', cause }));
    void check();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void check();
    });
    return () => {
      subscription.remove();
    };
  }, [check]);

  useEffect(() => {
    if (!expandForProgress) return;
    const frame = requestAnimationFrame(() => {
      sheet.current?.snapToIndex(0);
    });
    return () => cancelAnimationFrame(frame);
  }, [expandForProgress]);

  const install = async () => {
    if (!update || update.type !== 'bundle' || progress !== null) {
      return;
    }
    setError(false);
    setProgress(0);
    const expectedBytes = update.latest.size + update.latest.assets.reduce((sum, asset) => sum + asset.size, 0);
    setDownloadedBytes(0);
    setTotalBytes(expectedBytes);
    try {
      await downloadAndActivateBundle(update.latest, (value, downloaded, total) => {
        setProgress(value);
        setDownloadedBytes(downloaded);
        setTotalBytes(total);
      });
      sheet.current?.close();
      setUpdate(null);
    } catch (cause) {
      setProgress(null);
      setError(true);
    }
  };

  const openStore = () => {
    const url = Platform.OS === 'android'
      ? 'market://details?id=com.anonymous.households'
      : 'https://apps.apple.com/search?term=fyniq';
    void Linking.openURL(url).catch((cause) => {
      logger.debug({ event: '[BundleUpdate] ui:store-open-failed', cause });
      notificationService.error({ text1: 'Could not open the app store' });
    });
  };

  if (!update) return null;

  const downloadedLabel = formatMegabytes(downloadedBytes);
  const totalLabel = formatMegabytes(totalBytes || update.latest.size + update.latest.assets.reduce((sum, asset) => sum + asset.size, 0));

  return (
    <CommonSheet
      ref={sheet}
      hideHandle
      snapPoints={[expandForProgress ? '48%' : '50%']}
      enableDynamicSizing={false}
    >
      <BottomSheetView style={{ height: '100%' }}>
        <View style={{ height: '100%', paddingHorizontal: 24, paddingTop: 12, paddingBottom: Math.max(insets.bottom, 16) }}>
          <View style={{ height: 5, alignItems: 'center' }}>
            <View style={{ width: 68, height: 5, borderRadius: 3, backgroundColor: colors.border }} />
          </View>
          <View style={{ height: 28 }} />

          <View style={{ minHeight: 54, flexDirection: 'row', alignItems: 'center', gap: 16 }}>
            <View style={{ width: 54, height: 54, alignItems: 'center', justifyContent: 'center', borderRadius: 17, backgroundColor: themeColorValue(colors.secondary) }}>
              <View style={{ width: 24, height: 29, alignItems: 'center', justifyContent: 'center', borderRadius: 5, backgroundColor: colors.accentColor }}>
                <View style={{ position: 'absolute', top: 0, right: 0, width: 8, height: 8, borderBottomLeftRadius: 4, backgroundColor: themeColorValue(colors.secondary) }} />
                <View style={{ width: 12, height: 2, borderRadius: 1, marginTop: 3, marginBottom: 3, backgroundColor: themeColorValue(colors.accentForeground) }} />
                <View style={{ width: 12, height: 2, borderRadius: 1, marginBottom: 3, backgroundColor: themeColorValue(colors.accentForeground) }} />
                <View style={{ width: 8, height: 2, borderRadius: 1, backgroundColor: themeColorValue(colors.accentForeground) }} />
              </View>
            </View>
            <View className="flex-1">
              <Text style={{ marginBottom: 4, fontFamily: 'Roboto', fontSize: 11, lineHeight: 14, fontWeight: '700', letterSpacing: 1.2, color: colors.accentColor }}>
                FYNIQ UPDATE
              </Text>
              <Text style={{ fontFamily: 'Roboto', fontSize: 24, lineHeight: 30, fontWeight: '700', color: foreground }}>
                {progress !== null ? 'Downloading update' : update.type === 'bundle' ? 'A new Fyniq update' : 'Update the app to continue'}
              </Text>
            </View>
          </View>
          <View style={{ height: 28 }} />

          <View>
            <Text style={{ fontFamily: 'Roboto', fontSize: 15, lineHeight: 22, fontWeight: '400', color: mutedForeground }}>
              {progress !== null
                ? 'Fyniq is getting the latest improvements.'
                : update.type === 'bundle'
                  ? 'Get the latest improvements and fixes.'
                  : `Version ${update.latest.version} requires app version ${update.latest.nativeVersion}. Update Fyniq from your app store to continue.`}
            </Text>
            {update.type === 'bundle' && progress === null && (
              <Text style={{ fontFamily: 'Roboto', fontSize: 15, lineHeight: 22, fontWeight: '400', color: mutedForeground }}>
                Your account and data will stay as they are.
              </Text>
            )}
            {progress !== null && (
              <Text style={{ fontFamily: 'Roboto', fontSize: 15, lineHeight: 22, fontWeight: '400', color: mutedForeground }}>
                Keep the app open while we finish.
              </Text>
            )}
          </View>
          <View style={{ height: progress !== null ? 12 : 23 }} />

          {progress !== null ? (
            <View>
              <View className="overflow-hidden" style={{ height: 7, borderRadius: 9999, marginBottom: 16, backgroundColor: themeColorValue(colors.secondary) }}>
                <View style={{ height: '100%', borderRadius: 9999, width: `${Math.max(progress * 100, 2)}%`, backgroundColor: colors.accentColor }} />
              </View>
              <View className="flex-row items-baseline">
                <Text style={{ marginRight: 4, fontFamily: 'Roboto', fontSize: 15, lineHeight: 22, fontWeight: '700', color: foreground }}>{downloadedLabel}</Text>
                <Text style={{ fontFamily: 'Roboto', fontSize: 14, lineHeight: 20, fontWeight: '400', color: mutedForeground }}>of {totalLabel} downloaded</Text>
              </View>
            </View>
          ) : update.type === 'bundle' ? (
            <View
              className="flex-row items-center"
              style={{ height: 64, paddingHorizontal: 18, borderRadius: 16, backgroundColor: themeColorValue(colors.secondary) }}
            >
              <View className="flex-1">
                <Text style={{ marginBottom: 4, fontFamily: 'Roboto', fontSize: 12, lineHeight: 16, fontWeight: '700', letterSpacing: 0.5, color: mutedForeground }}>VERSION</Text>
                <Text style={{ fontFamily: 'Roboto', fontSize: 16, lineHeight: 22, fontWeight: '700', color: foreground }}>{update.latest.version}</Text>
              </View>
              <View style={{ width: 1, height: 38, backgroundColor: colors.divider }} />
              <View style={{ flex: 1, paddingLeft: 20 }}>
                <Text style={{ marginBottom: 4, fontFamily: 'Roboto', fontSize: 12, lineHeight: 16, fontWeight: '700', letterSpacing: 0.5, color: mutedForeground }}>DOWNLOAD SIZE</Text>
                <Text style={{ fontFamily: 'Roboto', fontSize: 16, lineHeight: 22, fontWeight: '700', color: foreground }}>
                  {formatMegabytes(update.latest.size + update.latest.assets.reduce((sum, asset) => sum + asset.size, 0))}
                </Text>
              </View>
            </View>
          ) : <View />}

          <View>
          <View style={{ height: 22 }} />
          {error && (
              <Text style={{ marginBottom: 12, fontFamily: 'Roboto', fontSize: 14, lineHeight: 20, fontWeight: '400', color: themeColorValue(colors.danger) }}>
                The update could not be installed. Check your connection and try again.
              </Text>
            )}
            {progress !== null ? (
              <View className="items-center justify-center" style={{ height: 56, borderRadius: 16, backgroundColor: colors.accentColor }}>
                <Text style={{ fontFamily: 'Roboto', fontSize: 16, lineHeight: 22, fontWeight: '700', color: themeColorValue(colors.accentForeground) }}>
                  Downloading…
                </Text>
              </View>
            ) : (
              <Pressable
                accessibilityRole="button"
                onPress={update.type === 'bundle' ? install : openStore}
                className="items-center justify-center"
                style={{ height: 56, borderRadius: 16, backgroundColor: colors.accentColor }}
              >
                <Text style={{ fontFamily: 'Roboto', fontSize: 16, lineHeight: 22, fontWeight: '700', color: themeColorValue(colors.accentForeground) }}>
                  {update.type === 'bundle' ? (error ? 'Try again' : 'Download') : 'Open app store'}
                </Text>
              </Pressable>
            )}
            <View style={{ height: 16 }} />
            <Text style={{ fontFamily: 'Roboto', fontSize: 14, lineHeight: 18, fontWeight: '400', textAlign: 'center', color: mutedForeground }}>
              {progress !== null
                ? `Version ${update.latest.version}  ·  App update`
                : update.type === 'bundle'
                  ? 'You can keep using Fyniq during the download.'
                  : 'Install the latest app version to continue.'}
            </Text>
          </View>
        </View>
      </BottomSheetView>
    </CommonSheet>
  );
}
