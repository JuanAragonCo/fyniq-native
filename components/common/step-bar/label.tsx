import Animated, { interpolate, SharedValue, useAnimatedStyle } from "react-native-reanimated";
import { Small } from "../ui/Typography";
import { useAppTheme } from "@/modules/common/theme/use-app-theme";
import { themeColorValue } from "@/modules/common/theme/themes";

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
  const { colors } = useAppTheme();
  const completedTextColor = themeColorValue(colors.mutedForeground);
  const activeTextColor = themeColorValue(colors.foreground);
  const inputColor = themeColorValue(colors.inputBackground);
  const backgroundColor = themeColorValue(colors.backgroundDark);

  const style = useAnimatedStyle(() => ({
    color: value.value > section.value ? completedTextColor : activeTextColor
  }))

  const containerStyle = useAnimatedStyle(() => ({
    height: 16,
    width: 50,
    position: 'absolute',
    left: interpolate(section.value, [min, max], [0, maxSize]) - 25,
    top: size + 4,
    backgroundColor: value.value > section.value ? inputColor : backgroundColor,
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
