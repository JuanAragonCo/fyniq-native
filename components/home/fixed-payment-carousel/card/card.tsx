import { Card } from "@/components/common/card";
import { H4, P } from "@/components/common/ui/Typography";
import { formatPrice } from "@/modules/common/utils/format";
import { IFixedPayment } from "@/modules/fixed-payment/models";
import Entypo from "@expo/vector-icons/Entypo";
import type { FixedPaymentStatus } from "@/modules/fixed-payment/utils/status";
import { Alert, Linking, Pressable, View } from "react-native";
import { CardToggle } from "./toggle";
import { CategoryChip } from "@/components/common/category-chip";
import { useTranslation } from "react-i18next";
import { ContextMenu } from "@/components/common/context-menu";
import { useMemo } from "react";
import Clipboard from "@react-native-clipboard/clipboard";
import { notificationService } from "@/modules/common/services/notification.service";
import { cn } from "@/lib/utils";
import { awesome, feather } from "./icons-utils";
import { fixedPaymentCardTheme as theme } from "./theme";
import { useAppTheme } from "@/modules/common/theme/use-app-theme";
import { themeColorValue } from "@/modules/common/theme/themes";


export const CARD_W = theme.size.width;
export const CARD_H = theme.size.height;

interface FixedPaymentCardProps {
  payment: IFixedPayment & { dayCount: number; status: FixedPaymentStatus };
  onSkip: () => void;
  onPress: () => void;
}
export function FixedPaymentCard({
  payment: { category, name, amount, status, dayCount, url, reference },
  onSkip,
  onPress
}: FixedPaymentCardProps) {

  const { t } = useTranslation('common', { keyPrefix: 'dashboard' })
  const { colors } = useAppTheme();
  const cardColors = {
    ...theme.color,
    text: themeColorValue(colors.foreground),
    muted: themeColorValue(colors.mutedForeground),
    separator: themeColorValue(colors.divider),
    icon: themeColorValue(colors.foreground),
  };

  const resolved = status !== 'pending';
  const items = useMemo(() => ([
    {
      label: t(status === 'paid' ? 'payAgain' : status === 'skipped' ? 'payNow' : 'markAsPaid'),
      id: 'pay', icon: awesome('circle-check'), onPress,
    },
    resolved ? null : {
      label: t('skipMonth'), id: 'skip', icon: feather('skip-forward'),
      onPress: () => Alert.alert(t('skipMonth'), t('skipMessage', { name }), [
        { text: t('cancel'), style: 'cancel' },
        { text: t('skipPayment'), onPress: onSkip },
      ]),
    },
    url ? { label: t('goToWebsite'), id: 'open-link', onPress: () => Linking.openURL(url), icon: feather('external-link') } : null,
    reference ? {
      label: t('copyReference'), id: 'see-reference', icon: feather('copy'), onPress: () => {
        Clipboard.setString(reference)
        notificationService.success({ text1: t('refCopied'), text2: t('copiedReference', { reference }) })

      }
    } : null,
  ]), [url, reference, t, onPress, onSkip, name, resolved, status]);

  return (
    <Card
      style={{
        width: CARD_W,
        height: CARD_H,
        padding: theme.spacing.padding,
        borderRadius: theme.radius.card,
        gap: theme.spacing.section,
      }}
      className="flex flex-col justify-between bg-whiteCard"
    >
      <View className="flex-row w-full items-center justify-between" style={{ gap: theme.spacing.action }}>
        <CategoryChip
          className={cn("flex-shrink", theme.className.category)}
          color={category.color || theme.color.categoryFallback}
        >
          {category.name}
        </CategoryChip>
        <ContextMenu
          items={items}
          renderButton={({ show }) => (
            <Pressable onPress={show}>
              {({ pressed }) => (
                <View
                  style={{ padding: theme.spacing.menuPadding }}
                  className={cn(["justify-center items-center rounded-full", pressed && 'bg-background-dark'])}
                >
              <Entypo size={theme.size.categoryIcon} color={cardColors.icon} name="dots-three-vertical" />
                </View>
              )}
            </Pressable>
          )}
        />
      </View>
      <View style={{ gap: theme.spacing.content }}>
        <H4 numberOfLines={1} style={{ fontSize: theme.typography.name, lineHeight: theme.typography.nameLineHeight, color: resolved ? theme.color.paid : cardColors.text }}>{name}</H4>
        <P numberOfLines={1} className="font-bold" style={{ fontSize: theme.typography.amount, lineHeight: theme.typography.amountLineHeight, color: resolved ? theme.color.paid : cardColors.text }}>
          {formatPrice(amount)}
        </P>
        {reference && <P numberOfLines={1} style={{ fontSize: theme.typography.detail, lineHeight: theme.typography.detailLineHeight, color: cardColors.muted }}>Ref: {reference}</P>}
        {!resolved && (
            <P style={{ fontSize: theme.typography.detail, lineHeight: theme.typography.detailLineHeight, color: dayCount < 0 ? theme.color.overdue : cardColors.muted }}>
            {dayCount < 0
              ? t('expiredDays', { count: Math.abs(dayCount) })
              : dayCount === 0
                ? t('expiresToday')
                : t('expiresInDays', { count: dayCount })}
          </P>
        )}
      </View>
      <View
        className="flex-row justify-end items-center border-t"
        style={{
          borderColor: cardColors.separator,
          borderTopWidth: theme.border.width,
          paddingTop: theme.spacing.footerTop,
        }}
      >
        <Pressable disabled={resolved} onPress={onPress} className="flex-row items-center" style={{ gap: theme.spacing.action }}>
          <P style={{ fontSize: theme.typography.detail, lineHeight: theme.typography.detailLineHeight, color: resolved ? theme.color.paid : cardColors.muted }}>
            {t(status === 'pending' ? 'markAsPaid' : status)}
          </P>
          <CardToggle value={resolved} iconColor={cardColors.icon} paidColor={theme.color.paid} />
        </Pressable>
      </View>
    </Card>
  );
}
