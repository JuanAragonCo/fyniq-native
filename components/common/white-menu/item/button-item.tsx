import { Pressable, View } from "react-native";
import { ButtonMenuItem } from "./types";
import { Large } from "../../ui/Typography";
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
          <Large className="text-accent font-bold px-sm">
            {label}
          </Large>
        </View>
      )}
    </Pressable>
  );
}
