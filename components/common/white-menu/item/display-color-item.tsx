import { Pressable, View } from "react-native";
import { Text } from "../../ui/Text";
import { DisplayColor as DisplayColorType } from "./types";

interface DisplayColorProps {
  item: DisplayColorType;
}
export function DisplayColor({ item }: DisplayColorProps) {
  return (
    <View className="flex-row items-center">
      <Pressable className="flex-1 p-card" onPress={item.onPress}>
        <View className="flex-1 flex-row items-center">
          <Text className="text-value leading-value font-medium flex-1">{item.label}</Text>
          <View style={{ backgroundColor: item.color }} className="w-size-small h-size-small rounded-full" />
        </View>
      </Pressable>
      {!item.single && <>
      <View className="bg-divider w-[1] h-full" />
      {item.label2 ? <Pressable className="flex-1 p-card" onPress={item.onPress2}>
        <View className="flex-row items-center">
          <Text className="text-value leading-value font-medium flex-1">{item.label2}</Text>
          <View style={{ backgroundColor: item.color2 }} className="w-size-small h-size-small rounded-full" />
        </View>
      </Pressable> : <View className="flex-1" />}
      </>}
    </View>
  );
}
