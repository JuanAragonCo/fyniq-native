import Entypo from "@expo/vector-icons/Entypo";
import { StyleProp, View, ViewStyle, Pressable } from "react-native";
import { twMerge } from "tailwind-merge";

interface BackButtonProps {
  onPress?: () => void;
  className?: string;
  style?: StyleProp<ViewStyle>;
}
export function BackButton({onPress, className, style}: BackButtonProps) {
  return (
      <Pressable onPress={onPress} style={[style, {position: 'absolute', left: 8, top: 2, width: 45, height: 45}]}>
        <View className={twMerge(["bg-whiteCard w-[45] h-[45] rounded-full justify-center items-center", className])}>
          <Entypo size={18} color="white" name="chevron-left" />
        </View>
      </Pressable>
  );
}
