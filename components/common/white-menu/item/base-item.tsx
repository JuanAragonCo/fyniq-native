import Entypo from "@expo/vector-icons/Entypo";
import { H4 } from "../../ui/Typography";
import { BaseMenuItem } from "./types";
import { Pressable, View } from 'react-native';

interface BaseItemProps {
  item: BaseMenuItem;
}
export function BaseItem({item: {onPress, label, icon: Icon}}: BaseItemProps) {
  return (
      <Pressable onPress={onPress}>
        <View className="p-4 flex-row items-center">
          {Icon &&
            <Icon />
          }
          <H4 className="flex-1 px-4">{label}</H4>
          <Entypo size={18} color="#8B6FF0" name="chevron-right" />
        </View>
      </Pressable>
  );
}
