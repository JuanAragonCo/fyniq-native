import Animated, { Extrapolation, interpolate, interpolateColor, SharedValue, useAnimatedStyle } from "react-native-reanimated";
import { Logo } from "../logo";
import { useAppTheme } from "@/modules/common/theme/use-app-theme";
import { themeColorValue } from "@/modules/common/theme/themes";

const HEADER_SIZE = 64;

interface HeaderProps {
  paddingTop: number;
  progress: SharedValue<number>;
  subComponent?: React.FC;
}
export function Header({ paddingTop, progress, subComponent: SubComponent }: HeaderProps) {
  const { colors } = useAppTheme();
  const headerColor = themeColorValue(colors.backgroundDark);
  const borderColor = themeColorValue(colors.divider);

  const containerStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(progress.value, [0, paddingTop + HEADER_SIZE], ['#00000000', headerColor]),
    borderBottomWidth: 1,
    borderBottomColor: interpolateColor(progress.value, [0, paddingTop + HEADER_SIZE], ['#00000000', borderColor])
  }))

  const style = useAnimatedStyle(() => ({
    height: interpolate(progress.value, [0, paddingTop + HEADER_SIZE], [paddingTop + HEADER_SIZE, paddingTop], Extrapolation.CLAMP),
  }));

  const logoStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, paddingTop + HEADER_SIZE], [1, 0], Extrapolation.CLAMP)
  }));

  return (
    <Animated.View style={containerStyle}>
      <Animated.View style={style} className="justify-center items-center">
        <Animated.View style={logoStyle} className="absolute bottom-0 left-1/2 -translate-x-1/2">
          <Logo size={48} />
        </Animated.View>
      </Animated.View>
      {SubComponent && (
        <SubComponent />
      )}
    </Animated.View>
  );
}
