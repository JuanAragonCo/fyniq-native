import { Pressable, View } from "react-native";
import { ButtonMenuItem } from "./types";
import { Large } from "../../ui/Typography";
import { ACCENT_COLOR } from "@/modules/common/consts/colors";
import { twMerge } from "tailwind-merge";

interface ButtonItemProps {
  item: ButtonMenuItem;
}
export function ButtonItem({ item: { icon: Icon, label } }: ButtonItemProps) {
  return (
    <Pressable>
      {({pressed}) => (
        <View className={twMerge("flex-row items-center p-4", pressed && 'bg-whiteCard')}>
          {Icon && <Icon color={ACCENT_COLOR} />}
          <Large className="flex-1 text-accent font-bold px-4">
            {label}
          </Large>
        </View>
      )}
    </Pressable>
  );
}
