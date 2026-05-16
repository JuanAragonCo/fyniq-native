import Animated, { Extrapolation, interpolate, interpolateColor, SharedValue, useAnimatedStyle } from "react-native-reanimated";
import { Logo } from "../logo";

const HEADER_SIZE = 64;

interface HeaderProps {
  paddingTop: number;
  progress: SharedValue<number>;
  subComponent?: React.FC;
}
export function Header({ paddingTop, progress, subComponent: SubComponent }: HeaderProps) {

  const containerStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(progress.value, [0, paddingTop + HEADER_SIZE], ['#00000000', '#06001aef']),
    borderBottomWidth: 1,
    borderBottomColor: interpolateColor(progress.value, [0, paddingTop + HEADER_SIZE], ['#00000000', '#06001aef'])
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
