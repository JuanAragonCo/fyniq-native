import { View } from "react-native";
import { twMerge } from "tailwind-merge";

interface CardProps {
  children?: React.ReactNode;
  className?: string;
}
export function Card({ children, className }: CardProps) {
  return (
    <View className={twMerge("p-4 bg-background rounded-2xl", className)}>
      {children}
    </View>
  );
}
