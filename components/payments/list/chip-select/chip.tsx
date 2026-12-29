import { Text } from "@/components/common/ui/Text";
import { Pressable, View } from "react-native";
import { cn } from "@/lib/utils";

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
      <View className="h-size-control bg-background-dark px-card items-center justify-center rounded-[20] flex-row gap-sm">
        <View className={cn("w-size-small h-size-small rounded-[8] border border-border", selected && "bg-white" )}/>
        <Text>{chip.name}</Text>
      </View>
    </Pressable>
  );
}
