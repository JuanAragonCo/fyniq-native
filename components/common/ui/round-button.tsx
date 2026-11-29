import Entypo from "@expo/vector-icons/Entypo";
import { Pressable } from "react-native";
import { twMerge } from "tailwind-merge";
import { useAppTheme } from "@/modules/common/theme/use-app-theme";
import { themeColorValue } from "@/modules/common/theme/themes";

interface RoundButtonProps {
  className?: string;
}

export function RoundButton({className}: RoundButtonProps) {
  const { colors } = useAppTheme();
  return (
    <Pressable className={twMerge("bg-accent w-16 h-16 rounded-full justify-center items-center", className)}>
      <Entypo size={26} name="magnifying-glass" color={themeColorValue(colors.accentForeground)}/>
    </Pressable>
  );
}
