import { Pressable, View } from "react-native";
import { DetailedMenuItem } from "./types";
import { Large, P } from "../../ui/Typography";
import Entypo from "@expo/vector-icons/Entypo";
import { useAppTheme } from "@/modules/common/theme/use-app-theme";
import { themeColorValue } from "@/modules/common/theme/themes";
import { twMerge } from "tailwind-merge";

interface DetailedItemProps {
  item: DetailedMenuItem;
}
export function DetailedItem({ item: { icon: Icon, label, description1, description2, onPress } }: DetailedItemProps) {
  const { colors } = useAppTheme();
  return (
    <Pressable onPress={onPress}>
      {({ pressed }) => (
        <View className={twMerge("p-4 flex-row items-center", pressed && 'bg-whiteCard')}>
          {Icon && (
            <Icon color={themeColorValue(colors.mutedForeground)} />
          )}
          <View className="flex-1 px-4">
            <Large className="font-bold">{label}</Large>
            <P className="text-muted-foreground">{description1}</P>
            <P className="text-muted-foreground">{description2}</P>
          </View>
          <Entypo color={colors.accentColor} name="chevron-right" size={18} />
        </View>
      )}
    </Pressable>
  );

}
