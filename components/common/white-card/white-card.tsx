import { ReactNode } from "react";
import { View } from "react-native";
import { twMerge } from "tailwind-merge";

interface WhiteCardProps {
  children?: ReactNode
  className?: string;
}
export function WhiteCard({ children, className }: WhiteCardProps) {
  return (
    <View className={twMerge("p-4 bg-whiteCard rounded-3xl", className)}>
      {children}
    </View>
  );
}
