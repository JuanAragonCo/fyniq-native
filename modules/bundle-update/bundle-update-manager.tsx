import BottomSheet, { BottomSheetView } from '@gorhom/bottom-sheet';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Linking, Platform, Pressable, View, type TextStyle } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CommonSheet } from '@/components/common/common-sheet';
import { Text } from '@/components/common/ui/Text';
import { useAppTheme } from '@/modules/common/theme/use-app-theme';
import { themeColorValue } from '@/modules/common/theme/themes';
import { notificationService } from '@/modules/common/services/notification.service';
import { logger } from '@/modules/common/services/logger.service';
import { appStyle } from '@/modules/common/consts/style';
import { BUNDLE_UPDATE_SUCCESS_KEY, checkForBundleUpdate, downloadAndActivateBundle, LatestBundle } from './update';

type UpdateState = { type: 'bundle'; latest: LatestBundle } | { type: 'store'; latest: LatestBundle } | null;

const typographyStyle = (variant: keyof typeof appStyle.typography): TextStyle => {
  const { size, lineHeight, weight, letterSpacing } = appStyle.typography[variant];
  return {
    fontFamily: appStyle.fontFamily,
    fontSize: size,
    lineHeight,
    fontWeight: weight as TextStyle['fontWeight'],
    ...(letterSpacing === undefined ? {} : { letterSpacing }),
  };
};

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
        <View style={{ height: '100%', paddingHorizontal: appStyle.spacing.lg, paddingTop: appStyle.spacing.md, paddingBottom: Math.max(insets.bottom, appStyle.spacing.card) }}>
          <View style={{ height: appStyle.size.bundleUpdate.handleHeight, alignItems: 'center' }}>
            <View style={{ width: appStyle.size.bundleUpdate.handleWidth, height: appStyle.size.bundleUpdate.handleHeight, borderRadius: appStyle.size.bundleUpdate.handleRadius, backgroundColor: colors.border }} />
          </View>
          <View style={{ height: appStyle.size.bundleUpdate.sectionSpacing }} />

          <View style={{ minHeight: appStyle.size.bundleUpdate.iconContainer, flexDirection: 'row', alignItems: 'center', gap: appStyle.spacing.card }}>
            <View style={{ width: appStyle.size.bundleUpdate.iconContainer, height: appStyle.size.bundleUpdate.iconContainer, alignItems: 'center', justifyContent: 'center', borderRadius: appStyle.size.bundleUpdate.iconContainerRadius, backgroundColor: themeColorValue(colors.secondary) }}>
              <View style={{ width: appStyle.size.bundleUpdate.documentWidth, height: appStyle.size.bundleUpdate.documentHeight, alignItems: 'center', justifyContent: 'center', borderRadius: appStyle.size.bundleUpdate.documentRadius, backgroundColor: colors.accentColor }}>
                <View style={{ position: 'absolute', top: 0, right: 0, width: appStyle.size.bundleUpdate.foldSize, height: appStyle.size.bundleUpdate.foldSize, borderBottomLeftRadius: appStyle.size.bundleUpdate.foldRadius, backgroundColor: themeColorValue(colors.secondary) }} />
                <View style={{ width: appStyle.size.bundleUpdate.lineLong, height: appStyle.size.bundleUpdate.lineHeight, borderRadius: appStyle.size.bundleUpdate.lineRadius, marginTop: appStyle.size.bundleUpdate.lineSpacing, marginBottom: appStyle.size.bundleUpdate.lineSpacing, backgroundColor: themeColorValue(colors.accentForeground) }} />
                <View style={{ width: appStyle.size.bundleUpdate.lineLong, height: appStyle.size.bundleUpdate.lineHeight, borderRadius: appStyle.size.bundleUpdate.lineRadius, marginBottom: appStyle.size.bundleUpdate.lineSpacing, backgroundColor: themeColorValue(colors.accentForeground) }} />
                <View style={{ width: appStyle.size.bundleUpdate.lineShort, height: appStyle.size.bundleUpdate.lineHeight, borderRadius: appStyle.size.bundleUpdate.lineRadius, backgroundColor: themeColorValue(colors.accentForeground) }} />
              </View>
            </View>
            <View className="flex-1">
              <Text style={[typographyStyle('eyebrow'), { marginBottom: appStyle.spacing.xs, color: colors.accentColor }]}>
                FYNIQ UPDATE
              </Text>
              <Text style={[typographyStyle('sheetTitle'), { color: foreground }]}>
                {progress !== null ? 'Downloading update' : update.type === 'bundle' ? 'A new Fyniq update' : 'Update the app to continue'}
              </Text>
            </View>
          </View>
          <View style={{ height: appStyle.size.bundleUpdate.sectionSpacing }} />

          <View>
            <Text style={[typographyStyle('body'), { color: mutedForeground }]}>
              {progress !== null
                ? 'Fyniq is getting the latest improvements.'
                : update.type === 'bundle'
                  ? 'Get the latest improvements and fixes.'
                  : `Version ${update.latest.version} requires app version ${update.latest.nativeVersion}. Update Fyniq from your app store to continue.`}
            </Text>
            {update.type === 'bundle' && progress === null && (
              <Text style={[typographyStyle('body'), { color: mutedForeground }]}>
                Your account and data will stay as they are.
              </Text>
            )}
            {progress !== null && (
              <Text style={[typographyStyle('body'), { color: mutedForeground }]}>
                Keep the app open while we finish.
              </Text>
            )}
          </View>
          <View style={{ height: progress !== null ? appStyle.size.bundleUpdate.progressGap : appStyle.size.bundleUpdate.detailsGap }} />

          {progress !== null ? (
            <View>
              <View className="overflow-hidden" style={{ height: appStyle.size.bundleUpdate.progressHeight, borderRadius: appStyle.size.bundleUpdate.pillRadius, marginBottom: appStyle.spacing.card, backgroundColor: themeColorValue(colors.secondary) }}>
                <View style={{ height: '100%', borderRadius: appStyle.size.bundleUpdate.pillRadius, width: `${Math.max(progress * 100, 2)}%`, backgroundColor: colors.accentColor }} />
              </View>
              <View className="flex-row items-baseline">
                <Text style={[typographyStyle('bodyStrong'), { marginRight: appStyle.spacing.xs, color: foreground }]}>{downloadedLabel}</Text>
                <Text style={[typographyStyle('caption'), { color: mutedForeground }]}>of {totalLabel} downloaded</Text>
              </View>
            </View>
          ) : update.type === 'bundle' ? (
            <View
              className="flex-row items-center"
              style={{ height: appStyle.size.bundleUpdate.detailsHeight, paddingHorizontal: appStyle.size.bundleUpdate.detailsPadding, borderRadius: appStyle.size.bundleUpdate.detailsRadius, backgroundColor: themeColorValue(colors.secondary) }}
            >
              <View className="flex-1">
                <Text style={[typographyStyle('label'), { marginBottom: appStyle.spacing.xs, color: mutedForeground }]}>VERSION</Text>
                <Text style={[typographyStyle('value'), { color: foreground }]}>{update.latest.version}</Text>
              </View>
              <View style={{ width: appStyle.size.bundleUpdate.separatorWidth, height: appStyle.size.bundleUpdate.separatorHeight, backgroundColor: colors.divider }} />
              <View style={{ flex: 1, paddingLeft: 20 }}>
                <Text style={[typographyStyle('label'), { marginBottom: appStyle.spacing.xs, color: mutedForeground }]}>DOWNLOAD SIZE</Text>
                <Text style={[typographyStyle('value'), { color: foreground }]}>
                  {formatMegabytes(update.latest.size + update.latest.assets.reduce((sum, asset) => sum + asset.size, 0))}
                </Text>
              </View>
            </View>
          ) : <View />}

          <View>
          <View style={{ height: appStyle.typography.body.lineHeight }} />
          {error && (
              <Text style={[typographyStyle('caption'), { marginBottom: appStyle.size.bundleUpdate.errorSpacing, color: themeColorValue(colors.danger) }]}>
                The update could not be installed. Check your connection and try again.
              </Text>
            )}
            {progress !== null ? (
              <View className="items-center justify-center" style={{ height: appStyle.size.bundleUpdate.actionHeight, borderRadius: appStyle.size.bundleUpdate.actionRadius, backgroundColor: colors.accentColor }}>
                <Text style={[typographyStyle('value'), { color: themeColorValue(colors.accentForeground) }]}>
                  Downloading…
                </Text>
              </View>
            ) : (
              <Pressable
                accessibilityRole="button"
                onPress={update.type === 'bundle' ? install : openStore}
                className="items-center justify-center"
                style={{ height: appStyle.size.bundleUpdate.actionHeight, borderRadius: appStyle.size.bundleUpdate.actionRadius, backgroundColor: colors.accentColor }}
              >
                <Text style={[typographyStyle('value'), { color: themeColorValue(colors.accentForeground) }]}>
                  {update.type === 'bundle' ? (error ? 'Try again' : 'Download') : 'Open app store'}
                </Text>
              </Pressable>
            )}
            <View style={{ height: appStyle.size.bundleUpdate.footerSpacing }} />
            <Text style={[typographyStyle('captionTight'), { textAlign: 'center', color: mutedForeground }]}>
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
