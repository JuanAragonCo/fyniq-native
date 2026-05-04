import { useEffect, useState } from "react";
import { View } from "react-native";
import { Gesture, GestureDetector, Pressable } from "react-native-gesture-handler";
import Animated, { SharedValue, useAnimatedReaction, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { scheduleOnRN, scheduleOnUI } from "react-native-worklets";
import AntIcon from '@expo/vector-icons/AntDesign';

const BUTTON_SIZE = 42;

interface RadioItemProps<T> {
  renderItem: (item: T) => React.ReactNode;
  data: readonly T[];
  size: number;
  height: number;
  onChange?: (item: T | null) => void;
  value?: T | null;
  compareFn?: (prevValue: T, nextValue: T) => boolean;
}
interface ItemProps {
  children: React.ReactNode;
  size: number;
  index: number;
  offset: SharedValue<number>
  sIndex: SharedValue<number | null>
}
function Item({ children, index, size, offset, sIndex }: ItemProps) {

  const xOffset = useSharedValue(1);
  const opacity = useSharedValue(1);
  const style = useAnimatedStyle(() => ({
    position: 'absolute',
    left: (index * size + offset.value) * xOffset.value,
    width: size,
    opacity: opacity.value
  }))

  useAnimatedReaction(() => sIndex.value, (nIndex, pIndex) => {
    if (pIndex === null && typeof nIndex === 'number') {
      if (index !== nIndex) {
        opacity.value = withTiming(0);
      } else {
        xOffset.value = withTiming(0)
      }
    } else if (typeof pIndex === 'number' && nIndex === null) {
      xOffset.value = withTiming(1);
      if (index !== nIndex) {
        opacity.value = withTiming(1)
      }
    } else if (typeof pIndex === 'number' && typeof nIndex === 'number') {
      if (index === nIndex) {
        opacity.value = withTiming(1);
        xOffset.value = withTiming(0);
      } else {
        opacity.value = withTiming(0);
        xOffset.value = withTiming(1);
      }

    }
  })

  return (
    <Animated.View style={style}>
      {children}
    </Animated.View>

  );

}
export function RadioItem<T>({ renderItem, data, size, height, onChange, value, compareFn = (p,v) => p === v }: RadioItemProps<T>) {

  const [selected, setSelected] = useState(false);
  const xOffset = useSharedValue(0);
  const startValue = useSharedValue(0);
  const sIndex = useSharedValue<number | null>(null);
  const panG = Gesture
    .Pan()
    .onStart(() => {
      startValue.value = xOffset.value;
    })
    .onUpdate(event => {
      xOffset.value = startValue.value + event.translationX;
    }).onEnd(() => {
      const max = 0
      const min = data.length * -1 + 1;
      const index = Math.max(Math.min(xOffset.value / size, max), min);
      const newOffset = Math.round(index) * size;
      xOffset.value = withTiming(newOffset)
    })

  const tapG = Gesture.Tap().onEnd((event) => {
    const offset = xOffset.value * -1;
    const index = Math.floor((event.x + offset) / size);
    sIndex.value = index;
    scheduleOnRN(setSelected, true);
    if (onChange)
      scheduleOnRN(onChange, data[index])
  })

  const compose = Gesture.Race(panG, tapG);

  useEffect(() => {
    if (!value) {
      sIndex.value = null;
      setSelected(false);
      onChange?.(null);
      return;
    }
    const index = data.findIndex(item => compareFn(item, value));
    if (index === -1) return;
    setSelected(true);
    sIndex.value = index;
    onChange?.(data[index])
  }, [value, data, sIndex, onChange, compareFn]);


  return (
    <View style={{height}} className="w-full">
      <GestureDetector gesture={compose}>
        <View style={{height}} className="flex-row items-center w-full">
          {data.map((item, i) => (
            <Item sIndex={sIndex} offset={xOffset} index={i} key={i} size={size}>
              {renderItem(item)}
            </Item>
          ))}
        </View>
      </GestureDetector>
      {selected && (
        <Pressable
          style={{ 
            left: size + 8, 
            top: 0, 
            width: BUTTON_SIZE, 
            height: BUTTON_SIZE, 
            position: 'absolute'
          }}
          onPress={() => {
            setSelected(false);
            scheduleOnUI(() => {
              'worklet'
              sIndex.value = null;
            })
          }}>
          <View className="w-full h-full rounded-full bg-muted justify-center items-center">
            <AntIcon color="white" name="close" />
          </View>
        </Pressable>
      )}
    </View>
  );
}
