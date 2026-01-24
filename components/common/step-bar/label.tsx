import Animated, { interpolate, SharedValue, useAnimatedStyle } from "react-native-reanimated";
import { Small } from "../ui/Typography";

const AnimatedText = Animated.createAnimatedComponent(Small);

export interface ISection {
    color: string;
    value: number;
    label?: string;
  }

interface LabelProps {
  section: ISection;
  min: number;
  max: number;
  maxSize: number;
  size: number
  value: SharedValue<number>
}
export function Label({ section, min, max, maxSize, size, value }: LabelProps) {

  const style = useAnimatedStyle(() => ({
    height: 16,
    width: 50,
    position: 'absolute',
    textAlign: 'center',
    left: interpolate(section.value, [min, max], [0, maxSize]) - 25,
    top: size + 4,
    color: value.value > section.value ? '#5D5E61' : 'white'
  }))

  return (
    <AnimatedText
      style={style}
    >
      {section.label}
    </AnimatedText>
  );
}
