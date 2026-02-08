import { View } from "react-native";
import { isDetailed, MenuItem } from "./types";
import { DetailedItem } from "./detailed-item";
import { BaseItem } from "./base-item";


interface ItemProps {
  item: MenuItem;
  last?: boolean;
}
export function Item({ item, last }: ItemProps) {


  return (
    <>
      {isDetailed(item) ? (
      <DetailedItem item={item} />
      ): (
      <BaseItem item={item} />
      )}
      {!last && (
        <View className="w-full border-b border-[#ffffff19]" />
      )}
    </>
  );
}
