import { CommonSheet } from "@/components/common/common-sheet";
import { H1, P } from "@/components/common/ui/Typography";
import { KeyboardView } from "@/modules/common/hooks/use-keyboard/view";
import BottomSheet, { BottomSheetView } from "@gorhom/bottom-sheet";
import { forwardRef } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { Text } from "@/components/common/ui/Text";
import { Button } from "@/components/common/ui/Button";
import { useAppTheme } from "@/modules/common/theme/use-app-theme";

interface LevelDescriptionProps {
  onClose: () => void;
}

export const LevelDescription = forwardRef<BottomSheet, LevelDescriptionProps>(function LevelDescription({ onClose }, ref) {
  const { colors } = useAppTheme();

  const { t } = useTranslation('common', { keyPrefix: 'levelDescription' })

  return (
    <CommonSheet ref={ref}>
      <BottomSheetView className="p-card">
        <View className="items-center">
          <H1 className="text-center">{t('experience')}</H1>
        </View>
        <View className="pt-sm">
          <P>{t('youGainExperience')}</P>
        </View>
        <View className="justify-center items-center py-xl">
          <MaterialCommunityIcons name="orbit" color={colors.accentColor} size={120} />
        </View>
        <Button onPress={onClose}>
          <Text>{t('accept')}</Text>
        </Button>
        <KeyboardView minHeight={100} />
      </BottomSheetView>
    </CommonSheet>
  );

})
