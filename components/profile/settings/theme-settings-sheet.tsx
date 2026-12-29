import BottomSheet, { BottomSheetView } from '@gorhom/bottom-sheet';
import { forwardRef } from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useTranslation } from 'react-i18next';
import { CommonSheet } from '@/components/common/common-sheet';
import { H3, Large, P } from '@/components/common/ui/Typography';
import { useThemeState } from '@/modules/common/theme/theme.state';
import { THEMES, themeColorValue, type ThemeAppearance, type ThemeId } from '@/modules/common/theme/themes';

const appearances: ThemeAppearance[] = ['light', 'dark', 'system'];
const themeOrder: ThemeId[] = ['fyniq', 'lagoon', 'solstice', 'verdant', 'legacy'];

export const ThemeSettingsSheet = forwardRef<BottomSheet>(function ThemeSettingsSheet(_props, ref) {
  const { t } = useTranslation('common', { keyPrefix: 'profile.settings.theme' });
  const themeId = useThemeState(state => state.themeId);
  const appearance = useThemeState(state => state.appearance);
  const setThemeId = useThemeState(state => state.setThemeId);
  const setAppearance = useThemeState(state => state.setAppearance);
  const insets = useSafeAreaInsets();

  return (
    <CommonSheet ref={ref} enablePanDownToClose>
      <BottomSheetView className="px-base pt-md gap-md" style={{ paddingBottom: insets.bottom + 24 }}>
        <H3>{t('title')}</H3>
        <P className="text-muted-foreground">{t('palette')}</P>
        {themeOrder.map(id => {
          const theme = THEMES[id];
          const selected = id === themeId;
          return (
            <Pressable
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              key={id}
              onPress={() => setThemeId(id as ThemeId)}
              className="flex-row items-center rounded-2xl bg-whiteCard px-card py-md"
            >
              <Large className="flex-1">{theme.label}</Large>
              <View className="flex-row gap-sm mr-md">
                {[theme.light.backgroundDark, theme.dark.backgroundDark, theme.dark.accent].map((color, index) => (
                  <View
                    key={index}
                    style={{ backgroundColor: themeColorValue(color) }}
                    className="h-size-medium w-size-medium rounded-full border border-border"
                  />
                ))}
              </View>
              {selected && <MaterialIcons name="check" size={22} color={themeColorValue(theme.dark.accent)} />}
            </Pressable>
          );
        })}
        <P className="text-muted-foreground mt-sm">{t('appearance')}</P>
        <View className="flex-row gap-sm">
          {appearances.map(option => {
            const selected = appearance === option;
            return (
              <Pressable
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                key={option}
                onPress={() => setAppearance(option)}
                className={`flex-1 items-center rounded-full border px-sm py-md ${selected ? 'border-accent bg-accent' : 'border-border bg-background'}`}
              >
                <Large className={selected ? 'text-accent-foreground' : ''}>{t(option)}</Large>
              </Pressable>
            );
          })}
        </View>
      </BottomSheetView>
    </CommonSheet>
  );
});

