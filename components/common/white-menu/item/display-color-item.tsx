import { Pressable, View } from "react-native";
import { Large } from "../../ui/Typography";
import { DisplayColor as DisplayColorType } from "./types";

interface DisplayColorProps {
  item: DisplayColorType;
}
export function DisplayColor({ item }: DisplayColorProps) {
  return (
    <View className="flex-row items-center">
      <Pressable className="flex-1 p-card" onPress={item.onPress}>
        <View className="flex-1 flex-row items-center">
          <Large className="flex-1">{item.label}</Large>
          <View style={{ backgroundColor: item.color }} className="w-size-small h-size-small rounded-full" />
        </View>
      </Pressable>
      <View className="bg-divider w-[1] h-full" />
      <Pressable className="flex-1 p-card" onPress={item.onPress2}>
        <View className="flex-row items-center">
          <Large className="flex-1">{item.label2}</Large>
          <View style={{ backgroundColor: item.color2 }} className="w-size-small h-size-small rounded-full" />
        </View>
      </Pressable>
    </View>
  );
}
