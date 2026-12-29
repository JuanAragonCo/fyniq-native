import { IconName } from "@/modules/common/utils/types";
import Entypo from "@expo/vector-icons/Entypo";
import { Pressable, View } from "react-native";
import { cn } from "@/lib/utils";
import { useAppTheme } from "@/modules/common/theme/use-app-theme";
import { themeColorValue } from "@/modules/common/theme/themes";

interface CustomButtonProps {
  onPress: () => void;
  icon: IconName<typeof Entypo>;
  showMarker?: boolean;
}
export function CustomButton({ onPress, icon, showMarker }: CustomButtonProps) {
  const { colors } = useAppTheme();
  return (
    <Pressable onPress={onPress} className="absolute right-2">
      {({ pressed }) => (
        <View className={cn('rounded-full w-size-controlXL h-size-controlXL justify-center items-center', pressed && 'bg-background')}>
          <Entypo name={icon} size={26} color={themeColorValue(colors.foreground)} />
          {showMarker && (
            <View className="absolute w-size-micro h-size-micro rounded-full bg-yellow-400 top-3 right-4" />
          )}
        </View>
      )}
    </Pressable>
  );

}
