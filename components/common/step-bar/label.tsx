import Animated, { interpolate, SharedValue, useAnimatedStyle } from "react-native-reanimated";
import { Small } from "../ui/Typography";
import { BG_DARK, BG_INPUT } from "@/modules/common/consts/colors";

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
    color: value.value > section.value ? '#5D5E61' : 'white'
  }))

  const containerStyle = useAnimatedStyle(() => ({
    height: 16,
    width: 50,
    position: 'absolute',
    left: interpolate(section.value, [min, max], [0, maxSize]) - 25,
    top: size + 4,
    backgroundColor: value.value > section.value ? BG_INPUT : BG_DARK,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2

  }))

  return (
    <Animated.View style={containerStyle}>
      <AnimatedText
        style={style}
        numberOfLines={1}
      >
        {section.label}
      </AnimatedText>
    </Animated.View>
  );
}
