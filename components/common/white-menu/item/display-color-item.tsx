import { View } from "react-native";
import { Large } from "../../ui/Typography";
import { DisplayColor as DisplayColorType } from "./types";

interface DisplayColorProps {
  item: DisplayColorType;
}
export function DisplayColor({ item }: DisplayColorProps) {
  return (
    <View className="flex-row items-center p-4 gap-3">
      <View className="flex-1 flex-row items-center">
        <Large className="flex-1">{item.label}</Large>
        <View style={{backgroundColor: item.color}} className="w-4 h-4 rounded-full"/>
      </View>
      <View className="bg-whiteCard w-[1] h-full"/>
      <View className="flex-1 flex-row items-center">
        <Large className="flex-1">{item.label2}</Large>
        <View style={{backgroundColor: item.color2}} className="w-4 h-4 rounded-full"/>
      </View>
    </View>
  );
}
