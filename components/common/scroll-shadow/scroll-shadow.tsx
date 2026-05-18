import Reanimated, { Extrapolation, interpolate, SharedValue, useAnimatedStyle } from 'react-native-reanimated';
import { LinearGradient as RNLinearGradient } from "expo-linear-gradient";
const LinearGradient = Reanimated.createAnimatedComponent(RNLinearGradient)

interface ScrollShadowProps {
  progress: SharedValue<number>;
}

export function ScrollShadow({ progress }: ScrollShadowProps) {
  const shadowStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 10], [0, 1], Extrapolation.CLAMP)
  }))
  return (
    <LinearGradient 
      style={[shadowStyle, { width: '100%', height: 32, position: 'absolute', left: 0, top: 0 }]} colors={["#060411", "#141221", "#141221"]} start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 1 }} />
  );

}
