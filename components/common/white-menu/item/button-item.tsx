import { Pressable, View } from "react-native";
import { ButtonMenuItem } from "./types";
import { Text } from "../../ui/Text";
import { useAppTheme } from "@/modules/common/theme/use-app-theme";
import { cn } from "@/lib/utils";

interface ButtonItemProps {
  item: ButtonMenuItem;
}
export function ButtonItem({ item: { icon: Icon, label, onPress } }: ButtonItemProps) {
  const { colors } = useAppTheme();
  return (
    <Pressable onPress={onPress}>
      {({pressed}) => (
        <View className={cn("flex-row items-center p-card justify-center", pressed && 'bg-whiteCard')}>
          {Icon && <Icon color={colors.accentColor} />}
          <Text className="text-value leading-value font-medium text-accent px-sm">
            {label}
          </Text>
        </View>
      )}
    </Pressable>
  );
}
