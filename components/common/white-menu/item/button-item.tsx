import { Pressable, View } from "react-native";
import { ButtonMenuItem } from "./types";
import { Large } from "../../ui/Typography";
import { ACCENT_LIGHT_COLOR } from "@/modules/common/consts/colors";
import { twMerge } from "tailwind-merge";

interface ButtonItemProps {
  item: ButtonMenuItem;
}
export function ButtonItem({ item: { icon: Icon, label, onPress } }: ButtonItemProps) {
  return (
    <Pressable onPress={onPress}>
      {({pressed}) => (
        <View className={twMerge("flex-row items-center p-4 justify-center", pressed && 'bg-whiteCard')}>
          {Icon && <Icon color={ACCENT_LIGHT_COLOR} />}
          <Large className="text-accent font-bold px-2">
            {label}
          </Large>
        </View>
      )}
    </Pressable>
  );
}
