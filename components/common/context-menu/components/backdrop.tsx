import { Pressable as NativePressable } from "react-native";
import Animated, { SharedValue, useAnimatedStyle } from 'react-native-reanimated';

const Pressable = Animated.createAnimatedComponent(NativePressable);

interface BackdropProps {
  children?: React.ReactNode;
  onPress: () => void;
  progress: SharedValue<number> 
}

export function Backdrop({ children, onPress, progress }: BackdropProps) {

  const style = useAnimatedStyle(() => ({
      backgroundColor: '#00000090',
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      opacity: progress.value
    }))


  return (
    <Pressable style={style} onPress={onPress}>
      {children}
    </Pressable>
  );
}
