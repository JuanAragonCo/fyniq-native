import { BlurView } from "expo-blur";
import MaskedView from "@react-native-masked-view/masked-view";
import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, View } from "react-native";
import Animated, { Extrapolation, interpolate, SharedValue, useAnimatedReaction, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { Logo } from "../logo";
import { useAppTheme } from "@/modules/common/theme/use-app-theme";

const HEADER_SIZE = 64;
const SUB_HEADER_SIZE = 49;
const BLUR_EXTRA_HEIGHT = 8;

export const getHeaderHeight = (paddingTop: number, hasSubComponent = false) =>
  paddingTop + HEADER_SIZE + (hasSubComponent ? SUB_HEADER_SIZE : 0);

interface HeaderProps {
  paddingTop: number;
  progress: SharedValue<number>;
  subComponent?: React.FC;
}
export function Header({ paddingTop, progress, subComponent: SubComponent }: HeaderProps) {
  const { isDark } = useAppTheme();
  const hidden = useSharedValue(0);
  const fullHeight = getHeaderHeight(paddingTop, !!SubComponent);

  useAnimatedReaction(
    () => progress.value,
    (current, previous) => {
      if (current <= 0) {
        hidden.value = withTiming(0, { duration: 180 });
      } else if (previous !== null && current > previous + 2) {
        hidden.value = withTiming(1, { duration: 180 });
      } else if (previous !== null && current < previous - 2) {
        hidden.value = withTiming(0, { duration: 180 });
      }
    }
  );

  const style = useAnimatedStyle(() => ({
    transform: [{
      translateY: interpolate(hidden.value, [0, 1], [0, -fullHeight], Extrapolation.CLAMP)
    }]
  }))

  const safeAreaBlurStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 12], [0, 1], Extrapolation.CLAMP)
  }));

  const logoStyle = useAnimatedStyle(() => ({
    opacity: interpolate(hidden.value, [0, 1], [1, 0], Extrapolation.CLAMP)
  }));

  return (
    <>
      <Animated.View
        pointerEvents="none"
        style={[{ position: 'absolute', top: 0, left: 0, right: 0, height: paddingTop + BLUR_EXTRA_HEIGHT, zIndex: 51 }, safeAreaBlurStyle]}
      >
        <MaskedView
          style={StyleSheet.absoluteFill}
          maskElement={(
            <LinearGradient
              colors={["#ffffff", "#ffffff", "rgba(255,255,255,0)"]}
              locations={[0, 0.78, 1]}
              style={StyleSheet.absoluteFill}
            />
          )}
        >
          <BlurView intensity={70} tint={isDark ? "dark" : "light"} style={StyleSheet.absoluteFill} />
        </MaskedView>
      </Animated.View>
      <Animated.View
        style={[{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: fullHeight,
          zIndex: 50,
          overflow: 'hidden'
        }, style]}
      >
      <View style={{ height: paddingTop + HEADER_SIZE }} className="justify-center items-center">
        <Animated.View style={logoStyle} className="absolute bottom-0 left-1/2 -translate-x-1/2">
          <Logo size={48} />
        </Animated.View>
      </View>
      {SubComponent && (
        <SubComponent />
      )}
      </Animated.View>
    </>
  );
}
