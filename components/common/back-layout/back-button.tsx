import Entypo from "@expo/vector-icons/Entypo";
import { StyleProp, View, ViewStyle, Pressable } from "react-native";
import { cn } from "@/lib/utils";
import { useAppTheme } from "@/modules/common/theme/use-app-theme";
import { themeColorValue } from "@/modules/common/theme/themes";
import { appStyle } from "@/modules/common/consts/style";

import { useTranslation } from "react-i18next";

interface BackButtonProps {
  onPress?: () => void;
  className?: string;
  style?: StyleProp<ViewStyle>;
}
export function BackButton({onPress, className, style}: BackButtonProps) {
  const { t } = useTranslation();
  const { colors } = useAppTheme();
  return (
      <Pressable accessibilityLabel={t("common.back")} accessibilityRole="button" onPress={onPress} style={[style, {position: 'absolute', left: appStyle.spacing.sm, top: appStyle.spacing.xxs, width: appStyle.size.primitive.backButton, height: appStyle.size.primitive.backButton}]}>
        <View className={cn(["bg-whiteCard w-size-backButton h-size-backButton rounded-full justify-center items-center", className])}>
          <Entypo size={18} color={themeColorValue(colors.foreground)} name="chevron-left" />
        </View>
      </Pressable>
  );
}
