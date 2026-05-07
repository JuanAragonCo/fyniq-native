import Entypo from "@expo/vector-icons/Entypo";
import { H4 } from "../../ui/Typography";
import { BaseMenuItem } from "./types";
import { Pressable, View } from 'react-native';
import { twMerge } from "tailwind-merge";

interface BaseItemProps {
  item: BaseMenuItem;
}
export function BaseItem({ item: { onPress, label, icon: Icon } }: BaseItemProps) {
  return (
    <Pressable onPress={onPress}>
      {({ pressed }) => (
        <View className={twMerge("p-4 flex-row items-center", pressed && "bg-whiteCard")}>
          {Icon &&
            <Icon />
          }
          <H4 className={twMerge("flex-1", Icon && "px-5")}>{label}</H4>
          <Entypo size={18} color="#547aed" name="chevron-right" />
        </View>
      )}
    </Pressable>
  );
}
