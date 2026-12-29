import { Pressable, View } from "react-native";
import { Tab, TAB_HEIGHT, TabItem } from "./tab";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

const ANIMATION_DURATION = 250;

/**
 * Calculate tab width based on tabs and container size
 */
function gw<I extends string>(tabs: TabItem<I>[], containerWidth: number) {
  'worklet'
  if (tabs.length === 0) return 0;

  return containerWidth / tabs.length;
}

interface TabsProps<I extends string> {
  tabs: TabItem<I>[];
  value: I;
  onChange: (item: TabItem<I>) => void;
}
export function Tabs<I extends string>({ tabs, value, onChange }: TabsProps<I>) {
  const [containerWidth, setContainerWidth] = useState(0);
  const containerRef = useRef<View>(null);
  const position = useSharedValue(0);

  useEffect(() => {
    function getIndex() {
      const index = tabs.findIndex(tab => tab.id === value);
      if (index === -1) return 0;

      return index;
    }

    position.value = withTiming(getIndex(), { duration: ANIMATION_DURATION })
  }, [value, tabs, position]);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    setContainerWidth(rect.width);
  }, []);

  const hoverStyles = useAnimatedStyle(() => ({
    height: TAB_HEIGHT,
    width: gw(tabs, containerWidth),
    position: 'absolute',
    top: 0,
    left: gw(tabs, containerWidth) * position.value,
  }));

  return (
    <View style={{ height: TAB_HEIGHT, borderRadius: TAB_HEIGHT / 2 }} className="w-full bg-input-background" ref={containerRef}>
      <Animated.View style={hoverStyles} className="p-xs">
        <View style={{ borderRadius: (TAB_HEIGHT - 4) / 2 }} className="w-full h-full bg-background-dark border border-input" />
      </Animated.View>
      <View className="absolute w-full h-full flex-row">
        {tabs.map(tab => (
          <Pressable className="flex-1" onPress={() => onChange(tab)} key={tab.id}>
            <View className='w-full'>
              <Tab tab={tab} selected={tab.id === value} />
            </View>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
