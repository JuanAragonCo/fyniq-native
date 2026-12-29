import { View } from "react-native";
import { P } from "../ui/Typography";

export const TAB_HEIGHT = 45;

export interface TabItem<I extends string> {
  label: string;
  id: I;

}

interface TabProps<I extends string> {
  tab: TabItem<I>;
  selected: boolean;
}

export function Tab<I extends string>({ tab: { label }, selected }: TabProps<I>) {
  return (
    <View className="w-full h-full justify-center items-center">
      <P className={selected ? 'text-white font-medium' : 'text-gray-200'}>
        {label}
      </P>
    </View>
  );
}
