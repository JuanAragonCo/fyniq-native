import { Pressable, View } from "react-native";
import { DetailedMenuItem } from "./types";
import { Large, P } from "../../ui/Typography";
import Entypo from "@expo/vector-icons/Entypo";
import { ACCENT_LIGHT_COLOR } from "@/modules/common/consts/colors";
import { twMerge } from "tailwind-merge";

interface DetailedItemProps {
  item: DetailedMenuItem;
}
export function DetailedItem({ item: { icon: Icon, label, description1, description2, onPress } }: DetailedItemProps) {
  return (
    <Pressable onPress={onPress}>
      {({ pressed }) => (
        <View className={twMerge("p-4 flex-row items-center", pressed && 'bg-whiteCard')}>
          {Icon && (
            <Icon color="#cecece" />
          )}
          <View className="flex-1 px-4">
            <Large className="font-bold">{label}</Large>
            <P className="text-[#cecece]">{description1}</P>
            <P className="text-[#cecece]">{description2}</P>
          </View>
          <Entypo color={ACCENT_LIGHT_COLOR} name="chevron-right" size={18} />
        </View>
      )}
    </Pressable>
  );

}
