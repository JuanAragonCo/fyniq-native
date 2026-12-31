import { Pressable, View } from "react-native";
import { P } from "../ui/Typography";
import { useState } from "react";

interface DaySelectorProps {
  value: number[];
  onChange: (val: number) => void;
}

export function DaySelector({ value, onChange }: DaySelectorProps) {
  const [columns, setColumns] = useState(7);
  return (
    <View className="flex-row flex-wrap" onLayout={({nativeEvent}) =>
      setColumns(Math.max(1, Math.min(7, Math.floor(nativeEvent.layout.width / 44))))}>
      {Array.from({length: 31}, (_, index) => {
        const day = index + 1;
        const selected = value.includes(day);
        return (
          <Pressable key={day} accessibilityRole="button" accessibilityState={{selected}}
            onPress={() => onChange(day)} style={{width: `${100 / columns}%`, minHeight: 44}}
            className="items-center justify-center">
            <View className={selected ? "bg-primary rounded-xl items-center justify-center min-w-10 min-h-10" : ""}>
              <P className={selected ? "text-primary-foreground" : ""}>{day}</P>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}
