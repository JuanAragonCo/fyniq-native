import { useColorScheme } from 'react-native';
import { useThemeState } from './theme.state';
import { resolveTheme } from './themes';

export function useAppTheme() {
  const systemScheme = useColorScheme();
  const themeId = useThemeState(state => state.themeId);
  const appearance = useThemeState(state => state.appearance);
  return resolveTheme(themeId, appearance, systemScheme === 'dark');
}

