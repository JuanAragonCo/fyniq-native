import { ReactNode } from "react";
import { StyleProp, View, ViewStyle } from "react-native";
import { appStyle } from "@/modules/common/consts/style";
import { cn } from "@/lib/utils";

interface WhiteCardProps {
  children?: ReactNode
  className?: string;
  style?: StyleProp<ViewStyle>;
}
export function WhiteCard({ children, className, style }: WhiteCardProps) {
  return (
    <View style={[{ padding: appStyle.spacing.card, borderRadius: appStyle.radius.card }, style]} className={cn("bg-whiteCard", className)}>
      {children}
    </View>
  );
}
