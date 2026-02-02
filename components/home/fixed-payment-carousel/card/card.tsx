import { Card } from "@/components/common/card";
import { H3, P } from "@/components/common/ui/Typography";
import { formatPrice } from "@/modules/common/utils/format";
import { IFixedPaymentCard } from "@/modules/fixed-payment/models";
import Entypo from "@expo/vector-icons/Entypo";
import { Pressable, View } from "react-native";
import { CardToggle } from "./toggle";
import { CategoryChip } from "@/components/common/category-chip";
import { useTranslation } from "react-i18next";

export const CARD_W = 168;
export const CARD_H = 170;

interface FixedPaymentCardProps {
  payment: IFixedPaymentCard & {dayCount: number};
  onPress: () => void;
}
export function FixedPaymentCard({
  payment: { category, name, amount, isPayed, dayCount },
  onPress 
}: FixedPaymentCardProps) {

  const { t } = useTranslation('common', {keyPrefix: 'dashboard'})

  return (
      <Card style={{width: CARD_W, height: CARD_H}} className="p-4 flex flex-col gap-4">
        <View className="flex-row w-full items-center justify-between">
          <CategoryChip color={category.color || "#fff"}>{category.name}</CategoryChip>
          <Pressable>
            <Entypo size={28} color="white" name="dots-three-vertical" />
          </Pressable>
        </View>
        <View>
          <H3>{name}</H3>
          <P>{formatPrice(amount)}</P>
        {!isPayed && (
          dayCount < 0 ? (
            <P className="text-destructive">{t('expiredDays', {days: Math.abs(dayCount)})}</P>
          ) : dayCount === 0 ? (
            <P>{t('expiresToday')}</P>
          ) : (
            <P>{t('expiresInDays', {days: dayCount})}</P>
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
