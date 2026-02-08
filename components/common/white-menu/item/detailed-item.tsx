import { Pressable, View } from "react-native";
import { DetailedMenuItem } from "./types";
import { P } from "../../ui/Typography";

interface DetailedItemProps {
  item: DetailedMenuItem;
}
export function DetailedItem({ item: { icon: Icon, label, description1, description2, onPress } }: DetailedItemProps) {
  return (
    <Pressable onPress={onPress}>
      <View className="p-4 flex-row items-center gap-2">
        {Icon && (
          <Icon />
        )}
        <View>
          <P className="font-bold">{label}</P>
          <P>{description1}</P>
          <P>{description2}</P>
        </View>
      </View>
    </Pressable>
  );

}
