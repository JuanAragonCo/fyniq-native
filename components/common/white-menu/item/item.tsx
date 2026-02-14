import { View } from "react-native";
import { isButton, isDetailed, isDisplay, isDisplayColor, MenuItem } from "./types";
import { DetailedItem } from "./detailed-item";
import { BaseItem } from "./base-item";
import { ButtonItem } from "./button-item";
import { DisplayItem } from "./display-item";
import { DisplayColor } from "./display-color-item";


interface ItemProps {
  item: MenuItem;
  last?: boolean;
}
export function Item({ item, last }: ItemProps) {

  return (
    <>
      {isDetailed(item) ? (
        <DetailedItem item={item} />
      ) : isButton(item) ? (
        <ButtonItem item={item} />
      ) : isDisplay(item) ? (
        <DisplayItem item={item} />
      ) : isDisplayColor(item) ? (
        <DisplayColor item={item} />
      ) : (
        <BaseItem item={item} />
      )}
      {!last && (
        <View className="w-full border-b border-[#ffffff19]" />
      )}
    </>
  );
}
