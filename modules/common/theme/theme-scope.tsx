import { useEffect } from 'react';
import { Appearance, Platform, View, useColorScheme } from 'react-native';
import { vars } from 'nativewind';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import * as SystemUI from 'expo-system-ui';
import { StatusBar } from 'expo-status-bar';
import { useThemeState } from './theme.state';
import { resolveTheme, themeColorValue } from './themes';

export function ThemeScope({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const themeId = useThemeState(state => state.themeId);
  const appearance = useThemeState(state => state.appearance);
  const { colors, isDark } = resolveTheme(themeId, appearance, systemScheme === 'dark');

  // Native iOS glass follows the window appearance, independently of navigation colors.
  useEffect(() => {
    if (Platform.OS === 'ios') {
      Appearance.setColorScheme(appearance === 'system' ? 'auto' : appearance);
    }
  }, [appearance]);

  useEffect(() => {
    SystemUI.setBackgroundColorAsync(themeColorValue(colors.backgroundDark)).catch(() => undefined);
  }, [colors.backgroundDark]);

  const navigationBase = isDark ? DarkTheme : DefaultTheme;
  const navigationTheme = {
    ...navigationBase,
    colors: {
      ...navigationBase.colors,
      background: themeColorValue(colors.background),
      card: colors.whiteCard,
      text: themeColorValue(colors.foreground),
      border: themeColorValue(colors.border),
      primary: themeColorValue(colors.accent),
    },
  };
  const variables = vars({
    '--white-card': colors.whiteCard,
    '--background': colors.background,
    '--background-dark': colors.backgroundDark,
    '--foreground': colors.foreground,
    '--input-background': colors.inputBackground,
    '--card': colors.card,
    '--card-foreground': colors.cardForeground,
    '--popover': colors.popover,
    '--popover-foreground': colors.popoverForeground,
    '--primary': colors.primary,
    '--primary-foreground': colors.primaryForeground,
    '--secondary': colors.secondary,
    '--secondary-foreground': colors.secondaryForeground,
    '--muted': colors.muted,
    '--muted-foreground': colors.mutedForeground,
    '--accent': colors.accent,
    '--accent-foreground': colors.accentForeground,
    '--destructive': colors.destructive,
    '--destructive-foreground': colors.destructiveForeground,
    '--border': colors.border,
    '--divider': colors.divider,
    '--ring': colors.ring,
    '--danger': colors.danger,
    '--success': colors.success,
  });

  return (
    <View style={[variables, { flex: 1, backgroundColor: themeColorValue(colors.backgroundDark) }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <ThemeProvider value={navigationTheme}>{children}</ThemeProvider>
    </View>
  );
}

