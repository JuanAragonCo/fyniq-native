import { Pressable, ScrollView, View } from "react-native";
import Feather from "@expo/vector-icons/Feather";
import { useAppTheme } from "@/modules/common/theme/use-app-theme";

interface RadioItemProps<T> {
  renderItem: (item: T) => React.ReactNode;
  data: readonly T[];
  size: number;
  height: number;
  onChange?: (item: T | null) => void;
  value?: T | null;
  compareFn?: (prevValue: T, nextValue: T) => boolean;
}

export function RadioItem<T>({ renderItem, data, size, height, onChange, value, compareFn = Object.is }: RadioItemProps<T>) {
  const { colors } = useAppTheme();
  const selected = value == null ? undefined : data.find(entry => compareFn(entry, value));
  return (
    <ScrollView horizontal keyboardShouldPersistTaps="handled" showsHorizontalScrollIndicator={false}
      contentContainerClassName="items-center gap-sm" style={{minHeight: height}}>
      {(selected ? [selected] : data).map((entry, index) => (
        <Pressable key={index} accessibilityRole="button" accessibilityState={{selected: !!selected}}
          style={{minHeight: height, minWidth: size}} className="flex-row items-center gap-sm"
          onPress={() => onChange?.(selected ? null : entry)}>
          <View>{renderItem(entry)}</View>
          {selected && <Feather name="x-circle" size={22} color={colors.accentColor} />}
        </Pressable>
      ))}
    </ScrollView>
  );
}
