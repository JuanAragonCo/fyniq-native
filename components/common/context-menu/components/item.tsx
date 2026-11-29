import { twMerge } from "tailwind-merge";
import { P } from "../../ui/Typography";
import { Pressable, View } from "react-native";
import { useAppTheme } from "@/modules/common/theme/use-app-theme";
import { themeColorValue } from "@/modules/common/theme/themes";

interface ContextItemProps {
  label: string;
  onPress?: () => void
  onHide: () => void;
  icon?: React.ElementType;
}
export function ContextItem({ label, onPress, onHide, icon: Icon }: ContextItemProps) {
  const { colors } = useAppTheme();

  const handlePress = () => {
    onHide();
    onPress?.();
  }

  return (
    <Pressable onPress={handlePress}>
      {({ pressed }) => (
        <View className={twMerge(["p-3 flex-row items-center justify-between", pressed && 'bg-background-dark'])}>
          <P numberOfLines={1} className="font-[500] flex-1">{label}</P>
          {!!Icon && <Icon color={themeColorValue(colors.foreground)} />}
        </View>
      )}
    </Pressable>
  );
}
