import Entypo from "@expo/vector-icons/Entypo";
import { Text } from "../../ui/Text";
import { BaseMenuItem } from "./types";
import { Pressable, View } from 'react-native';
import { cn } from "@/lib/utils";
import { useAppTheme } from "@/modules/common/theme/use-app-theme";


interface BaseItemProps {
  item: BaseMenuItem;
}
export function BaseItem({ item: { onPress, label, icon: Icon } }: BaseItemProps) {
  const { colors } = useAppTheme();
  return (
    <Pressable onPress={onPress}>
      {({ pressed }) => (
        <View className={cn("px-card py-[14px] flex-row items-center", pressed && "bg-whiteCard")}>
          {Icon &&
            <Icon color={colors.accentColor} />
          }
          <Text className={cn("text-value leading-value font-medium flex-1", Icon && "px-md")}>{label}</Text>
          <Entypo size={18} color={colors.accentColor} name="chevron-right" />
        </View>
      )}
    </Pressable>
  );
}
