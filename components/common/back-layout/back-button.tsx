import Entypo from "@expo/vector-icons/Entypo";
import { Pressable, StyleProp, ViewStyle } from "react-native";
import { twMerge } from "tailwind-merge";

interface BackButtonProps {
  onPress?: () => void;
  className?: string;
  style?: StyleProp<ViewStyle>;
}
export function BackButton({onPress, className, style}: BackButtonProps) {
  return (
      <Pressable onPress={onPress} style={style} className={twMerge(["bg-whiteCard w-[45] h-[45] rounded-full justify-center items-center", className])}>
        <Entypo size={18} color="white" name="chevron-left" />
      </Pressable>
  );
}
