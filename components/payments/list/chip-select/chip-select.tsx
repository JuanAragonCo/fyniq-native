import { View } from "react-native";
import { Chip, ChipItem } from "./chip";

interface ChipSelectProps {
  values: ChipItem[];
  value?: string | null;
  onChange: (value: ChipItem) => void;
}
export function ChipSelect({ values, onChange, value }: ChipSelectProps) {

  const handleChange = (item: ChipItem) => () => onChange(item);

  return (
    <View className="flex-row flex-wrap gap-sm">
      {values.map(item => (
        <Chip selected={value === item.id} onPress={handleChange(item)} key={item.id} chip={item} />
      ))}
    </View>
  );

}
