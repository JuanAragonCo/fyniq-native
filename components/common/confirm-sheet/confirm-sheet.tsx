import { CommonSheet } from "../common-sheet";
import { Large, P } from "../ui/Typography";
import { Button } from "../ui/Button";
import { Text } from "../ui/Text";
import { useTranslation } from "react-i18next";

interface ConfirmSheetProps {
  title: string;
  error?: string;
  description: string;
  onCancel: () => void;
  onConfirm: () => void;
  confirmText?: string;
  destructive?: boolean;
  isLoading?: boolean;
}
export function ConfirmSheet({
  title, error,
  description,
  confirmText,
  destructive,
  onCancel,
  onConfirm,
  isLoading
}: ConfirmSheetProps) {

  const { t } = useTranslation('common', { keyPrefix: 'common' })

  return (
    <CommonSheet presentation="modal" onDismiss={isLoading ? undefined : onCancel}>
      <Large>{title}</Large>
      <P>{description}</P>
      {error && <P accessibilityRole="alert" className="text-destructive">{error}</P>}
      <Button disabled={isLoading} onPress={onConfirm} variant={destructive ? 'destructive-fill' : 'default'}>
        <Text>{isLoading ? t('loading') : confirmText || t('confirm')}</Text>
      </Button>
      <Button disabled={isLoading} onPress={onCancel} variant="ghost"><Text>{t('cancel')}</Text></Button>
    </CommonSheet>
  );
}
