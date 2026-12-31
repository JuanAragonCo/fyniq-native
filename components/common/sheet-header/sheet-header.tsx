import { View } from "react-native";
import { Pressable } from "react-native-gesture-handler";
import EntypoIcon from '@expo/vector-icons/Entypo';
import Feather from "@expo/vector-icons/Feather";
import { useTranslation } from "react-i18next";
import { H2, Small } from "../ui/Typography";
import { useAppTheme } from "@/modules/common/theme/use-app-theme";
import { themeColorValue } from "@/modules/common/theme/themes";

interface SheetHeaderProps {
  onClose: () => void;
  title: string;
  caption?: string;
  icon?: React.ComponentProps<typeof Feather>["name"];
}
export function SheetHeader({ onClose, title, caption, icon }: SheetHeaderProps) {
  const { colors } = useAppTheme();
  const { t } = useTranslation();
  return (
    <View className="flex-row items-center px-card gap-md">
      {icon && <View className="w-12 h-12 rounded-2xl justify-center items-center bg-background-dark">
        <Feather name={icon} color={colors.accentColor} size={24} />
      </View>}
      <View className="flex-1">
        {caption && <Small numberOfLines={1} className="text-primary uppercase font-bold">{caption}</Small>}
        <H2 className="text-card-foreground">{title}</H2>
      </View>
      <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel={t("profile.householdDetail.close")}>
        <View style={{width: 44, height: 44}} className="rounded-full justify-center items-center bg-background-dark">
          <EntypoIcon color={themeColorValue(colors.foreground)} name="cross" size={26} />
        </View>
      </Pressable>
    </View>
  );
}
