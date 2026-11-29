import { Text } from "@/components/common/ui/Text";
import { Pressable, View } from "react-native";
import { twMerge } from "tailwind-merge";

export interface ChipItem {
  name: string;
  id: string;
}

interface ChipProps {
  chip: ChipItem;
  onPress: () => void;
  selected: boolean;
}

export function Chip({ chip, onPress, selected }: ChipProps) {
  return (
    <Pressable onPress={onPress}>
      <View className="h-[40] bg-background-dark px-4 items-center justify-center rounded-[20] flex-row gap-2">
        <View className={twMerge("w-[16] h-[16] rounded-[8] border border-border", selected && "bg-white" )}/>
        <Text>{chip.name}</Text>
      </View>
    </Pressable>
  );
}
