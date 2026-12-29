import Reanimated, { Extrapolation, interpolate, SharedValue, useAnimatedStyle } from 'react-native-reanimated';
import { LinearGradient as RNLinearGradient } from "expo-linear-gradient";
import { useAppTheme } from '@/modules/common/theme/use-app-theme';
import { themeColorValue } from '@/modules/common/theme/themes';
import { appStyle } from '@/modules/common/consts/style';
const LinearGradient = Reanimated.createAnimatedComponent(RNLinearGradient)

interface ScrollShadowProps {
  progress: SharedValue<number>;
}

export function ScrollShadow({ progress }: ScrollShadowProps) {
  const { colors } = useAppTheme();
  const shadowStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 10], [0, 1], Extrapolation.CLAMP)
  }))
  return (
    <LinearGradient 
      style={[shadowStyle, { width: '100%', height: appStyle.spacing.xl, position: 'absolute', left: 0, top: 0 }]} colors={[themeColorValue(colors.backgroundDark), themeColorValue(colors.background), themeColorValue(colors.background)]} start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 1 }} />
  );

}
