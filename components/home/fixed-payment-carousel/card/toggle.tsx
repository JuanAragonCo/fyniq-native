import { View } from 'react-native';
import Entypo from '@expo/vector-icons/Entypo';
import { createAnimatedComponent, interpolate, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useEffect } from 'react';
import { fixedPaymentCardTheme as theme } from "./theme";
import MaterialIcons from '@expo/vector-icons/MaterialCommunityIcons';

const AnimatedEntypo = createAnimatedComponent(Entypo);
const AMIcons = createAnimatedComponent(MaterialIcons);

interface CardToggleProps {
  value: boolean;
  iconColor: string;
  paidColor: string;
}
export function CardToggle({ value, iconColor, paidColor }: CardToggleProps) {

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
    <View style={{ width: theme.size.toggle, height: theme.size.toggle }}>
      <AnimatedEntypo style={offStyle} name="circle" className="absolute top-0 left-0" size={theme.size.toggle} color={iconColor} />
      <AMIcons style={onStyle} name="check-circle-outline" className="absolute top-0 left-0" size={theme.size.toggle} color={paidColor} />
    </View>
  );
}
