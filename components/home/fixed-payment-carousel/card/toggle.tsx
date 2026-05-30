import { View } from 'react-native';
import Entypo from '@expo/vector-icons/Entypo';
import { createAnimatedComponent, interpolate, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useEffect } from 'react';
import MaterialIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { BG_DARK } from '@/modules/common/consts/colors';

const AnimatedEntypo = createAnimatedComponent(Entypo);
const AMIcons = createAnimatedComponent(MaterialIcons);

interface CardToggleProps {
  value: boolean;
}
export function CardToggle({ value }: CardToggleProps) {

  const progress = useSharedValue(0);

  useEffect(() => {
    if (value) {
      progress.value = withTiming(1);
    } else {
      progress.value = withTiming(0);
    }

  }, [value, progress]);

  const onStyle = useAnimatedStyle(() => ({
    opacity: progress.value
  }));

  const offStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 1], [1, 0])
  }));


  return (
    <View className='w-[28px] h-[28px]'>
      <AnimatedEntypo style={offStyle} name="circle" className="absolute top-0 left-0" size={28} color="white" />
      <AMIcons style={onStyle} name="check-circle-outline" className="absolute top-0 left-0" size={29} color="#4a5565" />
    </View>
  );
}
