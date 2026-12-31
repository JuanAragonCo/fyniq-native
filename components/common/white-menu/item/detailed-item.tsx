import { Pressable, View } from "react-native";
import { DetailedMenuItem } from "./types";
import { Text } from "../../ui/Text";
import { P } from "../../ui/Typography";
import Entypo from "@expo/vector-icons/Entypo";
import { useAppTheme } from "@/modules/common/theme/use-app-theme";
import { themeColorValue } from "@/modules/common/theme/themes";
import { cn } from "@/lib/utils";

interface DetailedItemProps {
  item: DetailedMenuItem;
}
export function DetailedItem({ item: { icon: Icon, label, description1, description2, onPress } }: DetailedItemProps) {
  const { colors } = useAppTheme();
  return (
    <Pressable onPress={onPress}>
      {({ pressed }) => (
        <View className={cn("p-card flex-row items-center", pressed && 'bg-whiteCard')}>
          {Icon && (
            <Icon color={themeColorValue(colors.mutedForeground)} />
          )}
          <View className="flex-1 px-card">
            <Text className="text-value leading-value font-medium">{label}</Text>
            <P className="text-muted-foreground">{description1}</P>
            <P className="text-muted-foreground">{description2}</P>
          </View>
          <Entypo color={colors.accentColor} name="chevron-right" size={18} />
        </View>
      )}
    </Pressable>
  );

}
