import { StyleProp, View, ViewStyle } from "react-native";
import { twMerge } from "tailwind-merge";

interface CardProps {
  children?: React.ReactNode;
  className?: string;
  style?: StyleProp<ViewStyle>
}
export function Card({ children, className, style }: CardProps) {
  return (
    <View style={style} className={twMerge("p-4 bg-background rounded-2xl", className)}>
      {children}
    </View>
  );
}
