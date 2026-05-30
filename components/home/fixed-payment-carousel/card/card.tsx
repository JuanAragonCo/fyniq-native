import { Card } from "@/components/common/card";
import { H3, P } from "@/components/common/ui/Typography";
import { formatPrice } from "@/modules/common/utils/format";
import { IFixedPayment } from "@/modules/fixed-payment/models";
import Entypo from "@expo/vector-icons/Entypo";
import { Linking, Pressable, View } from "react-native";
import { CardToggle } from "./toggle";
import { CategoryChip } from "@/components/common/category-chip";
import { useTranslation } from "react-i18next";
import { ContextMenu } from "@/components/common/context-menu";
import { useMemo } from "react";
import Clipboard from "@react-native-clipboard/clipboard";
import { notificationService } from "@/modules/common/services/notification.service";
import { twMerge } from "tailwind-merge";
import { awesome, feather, material } from "./icons-utils";


export const CARD_W = 168;
export const CARD_H = 170;

interface FixedPaymentCardProps {
  payment: IFixedPayment & { dayCount: number };
  onPress: () => void;
}
export function FixedPaymentCard({
  payment: { category, name, amount, isPayed, dayCount, url, reference },
  onPress
}: FixedPaymentCardProps) {

  const { t } = useTranslation('common', { keyPrefix: 'dashboard' })

  const items = useMemo(() => ([
    isPayed ? null : { label: t('markAsPaid'), id: 'pay', icon: awesome('circle-check'), onPress },
    url ? { label: t('goToWebsite'), id: 'open-link', onPress: () => Linking.openURL(url), icon: feather('external-link') } : null,
    reference ? {
      label: t('copyReference'), id: 'see-reference', icon: feather('copy'), onPress: () => {
        Clipboard.setString(reference)
        notificationService.success({ text1: t('refCopied'), text2: t('copiedReference', { reference }) })

      }
    } : null,
    isPayed && !url && !reference ? {label: 'Tell a joke', onPress: () => {
      notificationService.success({text1: "Why should you knock on your refrigerator door?", text2: 'There may be salad dressing in there.'})

    }, id: 'joke', icon: material('party-popper')} : null
  ]), [url, reference, t, onPress, isPayed]);

  return (
    <Card style={{ width: CARD_W, height: CARD_H }} className="p-2 flex flex-col gap-2">
      <View className="flex-row w-full items-center gap-1 justify-between">
        <CategoryChip className="flex-shrink" color={category.color || "#fff"}>{category.name}</CategoryChip>
        <ContextMenu
          items={items}
          renderButton={({ show }) => (
            <Pressable onPress={show}>
              {({ pressed }) => (
                <View className={twMerge(["justify-center items-center p-3 rounded-full", pressed && 'bg-background-dark'])}>
                  <Entypo size={18} color="white" name="dots-three-vertical" />
                </View>
              )}
            </Pressable>
          )}
        />
      </View>
      <View className="flex-1">
        <H3 className={isPayed ? 'text-gray-600': undefined}>{name}</H3>
        {reference && <P className={isPayed ? "text-gray-600" : "text-gray-400"}>Ref: {reference}</P>}
        <P className={isPayed ? "text-gray-600" : "text-gray-400"}>{formatPrice(amount)}</P>
        {!isPayed && (
          dayCount < 0 ? (
            <P className="text-destructive">{t('expiredDays', { count: Math.abs(dayCount) })}</P>
          ) : dayCount === 0 ? (
            <P>{t('expiresToday')}</P>
          ) : (
            <P>{t('expiresInDays', { count: dayCount })}</P>
          )
        )}
      </View>
      <View className="flex-row justify-end">
        <Pressable disabled={isPayed} onPress={onPress}>
          <CardToggle value={isPayed} />
        </Pressable>
      </View>
    </Card>
  );
}
