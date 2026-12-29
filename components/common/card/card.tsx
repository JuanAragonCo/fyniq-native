import { StyleProp, View, ViewStyle } from "react-native";
import { appStyle } from "@/modules/common/consts/style";
import { twMerge } from "tailwind-merge";

interface CardProps {
  children?: React.ReactNode;
  className?: string;
  style?: StyleProp<ViewStyle>
}
export function Card({ children, className, style }: CardProps) {
  return (
    <View style={[{ padding: appStyle.spacing.card, borderRadius: appStyle.radius.card }, style]} className={twMerge("bg-whiteCard", className)}>
      {children}
    </View>
  );
}
