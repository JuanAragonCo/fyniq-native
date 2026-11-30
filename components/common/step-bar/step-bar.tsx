import { Fragment, useState } from "react";
import { View } from "react-native";
import Animated, { Extrapolation, interpolate, interpolateColor, SharedValue, useAnimatedStyle } from "react-native-reanimated";
import { ISection, Label, LABEL_HEIGHT } from "./label";

interface StepBarProps {
  size?: number;
  max?: number;
  min?: number;
  value: SharedValue<number>;
  sections?: ISection[],
  sectionSize?: number;
  minColor?: string;
  maxColor?: string;
}

export function StepBar(
  {
    size = 12,
    min = 0,
    max = 100,
    value,
    sections = [],
    sectionSize = 6,
    minColor = '#5BB700',
    maxColor = '#E0473D',
  }: StepBarProps
) {
  const [maxSize, setMaxSize] = useState(0);

  const sectionValues = [min, ...sections.map(section => section.value), max]

  const style = useAnimatedStyle(() => ({
    height: size,
    width: interpolate(value.value, [min, max], [size, maxSize], Extrapolation.CLAMP),
    backgroundColor: interpolateColor(
      value.value,
      sectionValues,
      [minColor, ...sections.map(section => section.color), maxColor]
    ),
    borderRadius: size / 2,
  }));

  return (
    <View style={{ height: size + 4 + LABEL_HEIGHT }} onLayout={e => setMaxSize(e.nativeEvent.layout.width)} className="w-full">
      <Animated.View style={style} />
      {sections.map((section, index) => (
        <Fragment key={index}>
          {/* Indicator */}
          <View
            style={{
              width: sectionSize,
              height: sectionSize,
              borderRadius: sectionSize / 2,
              backgroundColor: section.color,
              position: 'absolute',
              top: (size - sectionSize) / 2,
              left: interpolate(
                section.value,
                [min, max],
                [0, Math.max(0, maxSize - sectionSize)],
                Extrapolation.CLAMP
              )
            }}
          />
          {section.label && (
            <Label
              section={section}
              min={min}
              max={max}
              maxSize={maxSize}
              size={size}
              value={value}
            />
          )}
        </Fragment>
      ))}
    </View>
  );
}
