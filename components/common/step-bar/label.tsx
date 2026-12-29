import Animated, { interpolate, SharedValue, useAnimatedStyle } from "react-native-reanimated";
import { Small } from "../ui/Typography";
import { appStyle } from "@/modules/common/consts/style";
import { useAppTheme } from "@/modules/common/theme/use-app-theme";
import { themeColorValue } from "@/modules/common/theme/themes";

const AnimatedText = Animated.createAnimatedComponent(Small);

export const LABEL_HEIGHT = appStyle.size.primitive.compact;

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
  const completedBackgroundColor = themeColorValue(colors.secondary);
  const backgroundColor = themeColorValue(colors.backgroundDark);

  const style = useAnimatedStyle(() => ({
    color: value.value > section.value ? completedTextColor : activeTextColor,
  }))

  const containerStyle = useAnimatedStyle(() => ({
    height: LABEL_HEIGHT,
    width: appStyle.size.primitive.marker,
    position: 'absolute',
    left: interpolate(
      section.value,
      [min, max],
      [0, Math.max(0, maxSize - appStyle.size.primitive.marker)],
      'clamp'
    ),
    top: size + appStyle.spacing.xs,
    backgroundColor: value.value > section.value ? completedBackgroundColor : backgroundColor,
    borderRadius: appStyle.radius.stepLabel,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: appStyle.spacing.xxs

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
