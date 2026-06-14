import { IconName } from "@/modules/common/utils/types";
import Entypo from "@expo/vector-icons/Entypo";
import { Pressable, View } from "react-native";
import { twMerge } from "tailwind-merge";

interface CustomButtonProps {
  onPress: () => void;
  icon: IconName<typeof Entypo>;
  showMarker?: boolean;
}
export function CustomButton({ onPress, icon, showMarker }: CustomButtonProps) {
  return (
    <Pressable onPress={onPress} className="absolute right-2">
      {({ pressed }) => (
        <View className={twMerge('rounded-full w-14 h-14 justify-center items-center', pressed && 'bg-background')}>
          <Entypo name={icon} size={26} color="white" />
          {showMarker && (
            <View className="absolute w-3 h-3 rounded-full bg-yellow-400 top-3 right-4" />
          )}
        </View>
      )}
    </Pressable>
  );

}
