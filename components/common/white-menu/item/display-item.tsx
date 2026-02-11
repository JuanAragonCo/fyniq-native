import { View } from "react-native";
import { Large, P } from "../../ui/Typography";
import { DisplayItem as DisplayItemType } from "./types";

interface DisplayItemProps {
  item: DisplayItemType;
}
export function DisplayItem({ item }: DisplayItemProps) {
  return (
    <View className="flex-row items-center p-4">
      <Large className="flex-1">{item.label}</Large>
      <P className="text-right font-bold text-accent">{item.display}</P>
    </View>
  );
}
