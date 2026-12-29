import BottomSheet, { BottomSheetView } from "@gorhom/bottom-sheet";
import { forwardRef } from "react";
import { CommonSheet } from "../common-sheet";
import { Large, P } from "../ui/Typography";
import { Button } from "../ui/Button";
import { Text } from "../ui/Text";
import { View } from "react-native";
import { KeyboardView } from "@/modules/common/hooks/use-keyboard/view";
import { useTranslation } from "react-i18next";

interface ConfirmSheetProps {
  title: string;
  description: string;
  onCancel: () => void;
  onConfirm: () => void;
  confirmText?: string;
  destructive?: boolean;
  isLoading?: boolean;
}
export const ConfirmSheet = forwardRef<BottomSheet, ConfirmSheetProps>(function ConfirmSheet({ 
  title,
  description,
  confirmText,
  destructive,
  onCancel,
  onConfirm,
  isLoading
}, ref) {

  const { t } = useTranslation('common', { keyPrefix: 'common' })

  return (
    <CommonSheet ref={ref}>
      <BottomSheetView>
        <View className="flex flex-col gap-xs p-card">
          <Large>{title}</Large>
          <P>{description}</P>
          <View className="mt-card gap-sm">
            <Button disabled={isLoading} onPress={onConfirm} variant={destructive ? 'destructive-fill' : 'default'}>
              <Text>{isLoading ? t('loading') : confirmText || t('confirm')}</Text>
            </Button>
            <Button disabled={isLoading} onPress={onCancel} variant="secondary">
              <Text>{t('cancel')}</Text>
            </Button>
          </View>
        </View>

        <KeyboardView minHeight={150} />
      </BottomSheetView>
    </CommonSheet>
  );


})
