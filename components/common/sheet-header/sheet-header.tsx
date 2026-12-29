import { View } from "react-native";
import { Pressable } from "react-native-gesture-handler";
import EntypoIcon from '@expo/vector-icons/Entypo';
import { H2 } from "../ui/Typography";
import { useAppTheme } from "@/modules/common/theme/use-app-theme";
import { themeColorValue } from "@/modules/common/theme/themes";

interface SheetHeaderProps {
  onClose: () => void;
  title: string;
}
export function SheetHeader({ onClose, title }: SheetHeaderProps) {
  const { colors } = useAppTheme();
  return (
    <View className="flex-row items-center justify-between px-card">
      <Pressable onPress={onClose}>
        <View className="w-size-marker h-size-marker rounded-full justify-center items-center bg-background-dark">
          <EntypoIcon color={themeColorValue(colors.foreground)} name="cross" size={26} />
        </View>
      </Pressable>
      <H2 className="text-card-foreground text-center">{title}</H2>
      <View className="w-size-marker" />
    </View>
  );
}
