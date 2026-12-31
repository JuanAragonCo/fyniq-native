import { Pressable, View } from "react-native";
import Feather from "@expo/vector-icons/Feather";
import { Text } from "../../ui/Text";
import { P, Small } from "../../ui/Typography";
import { DisplayItem as DisplayItemType } from "./types";
import { useAppTheme } from "@/modules/common/theme/use-app-theme";

export function DisplayItem({ item }: { item: DisplayItemType }) {
  const { colors } = useAppTheme();
  const { icon: Icon, onPress, initials, color } = item;
  const Component = onPress ? Pressable : View;
  return (
    <Component onPress={onPress} accessibilityRole={onPress ? "button" : undefined}
      className="flex-row items-center px-card py-[14px] gap-md">
      {Icon && <Icon color={colors.accentColor} />}
      {color && <View style={{ backgroundColor: color }} className="w-size-small h-size-small rounded-full" />}
      {initials && <View className="rounded-full bg-background-dark w-10 h-10 items-center justify-center">
        <Text className="text-value leading-value font-medium text-primary">{initials}</Text>
      </View>}
      <View className="flex-1">
        <Text className="text-value leading-value font-medium">{item.label}</Text>
        {item.subtitle && <Small className="text-muted-foreground">{item.subtitle}</Small>}
      </View>
      <P className="text-right text-muted-foreground" style={{maxWidth:'48%'}}>{item.display}</P>
      {onPress && <Feather color={colors.accentColor} name="chevron-right" size={18} />}
    </Component>
  );
}
