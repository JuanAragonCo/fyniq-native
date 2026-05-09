import { StyleProp, ViewStyle } from "react-native";
import Animated, { interpolate, SharedValue, useAnimatedStyle } from "react-native-reanimated";

interface ContainerProps {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>
  width: number;
  progress: SharedValue<number>;
}
export function Container({ children, style, width, progress }: ContainerProps) {

  const animStyle = useAnimatedStyle(() => ({
    width,
    opacity: progress.value,
    transform: [
      {scaleY: interpolate(progress.value, [0, 1], [0.8, 1])},
      {translateY: `${interpolate(progress.value, [0, 1], [-20, 0])}%`}
    ]
  }));


  return (
    <Animated.View style={[animStyle,style]} className="bg-background rounded-md absolute overflow-hidden">
      {children}
    </Animated.View>
  );

}
