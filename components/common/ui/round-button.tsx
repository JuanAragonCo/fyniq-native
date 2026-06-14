import Entypo from "@expo/vector-icons/Entypo";
import { Pressable } from "react-native";
import { twMerge } from "tailwind-merge";

interface RoundButtonProps {
  className?: string;
}

export function RoundButton({className}: RoundButtonProps) {
  return (
    <Pressable className={twMerge("bg-accent w-16 h-16 rounded-full justify-center items-center", className)}>
      <Entypo size={26} name="magnifying-glass" color="white"/>
    </Pressable>
  );
}
