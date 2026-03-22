import { Pressable, View } from "react-native";
import { P } from "../ui/Typography";
import { twMerge } from "tailwind-merge";

const rows = Array.from({ length: 4 }).map((_, i) => {
  const size = 8;
  return Array.from({ length: size }).map((_, j) => {
    return (i * size) + j + 1
  })
});

interface DaySelectorProps {
  value: number[];
  onChange: (val: number) => void;
}
export function DaySelector({ value, onChange }: DaySelectorProps) {
  return (
    <View>
      {rows.map((row, i) => (
        <View className="flex-row" key={i}>
          {row.map(day => (
            <Pressable onPress={() => onChange(day)} className="flex-1 h-12" key={day}>
              <View className={twMerge(["flex-1 m-1 items-center justify-center py-2", value.includes(day) && "border rounded-xl border-primary"])}>
                <P>{day === 32 ? '' : day}</P>
              </View>
            </Pressable>
          ))}
        </View>
      ))}
    </View>
  );
}
