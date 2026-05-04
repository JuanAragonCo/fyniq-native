import { H3 } from "@/components/common/ui/Typography";
import { useTranslation } from "react-i18next";
import { Dimensions, View } from 'react-native';
import Carousel from "react-native-reanimated-carousel";
import { CARD_H, CARD_W, FixedPaymentCard } from "./card/card";
import { useListFixedPaymentsQ } from "@/modules/fixed-payment/hooks/query/list-payments";
import { memo, useMemo } from "react";
import { IFixedPayment } from "@/modules/fixed-payment/models";
import dayjs from "dayjs";
import CronExpressionParser from "cron-parser";

export const screenWidth = Dimensions.get('screen').width;

interface FixedPaymentCarouselProps {
  onAddPayment: (payment: IFixedPayment) => void;
}
function FixedPaymentCarouselComponent({ onAddPayment }: FixedPaymentCarouselProps) {
  const { t } = useTranslation('common', { keyPrefix: 'dashboard' });
  const { fixedPayments } = useListFixedPaymentsQ(null);
  const carouselHeight = 170

  const fixedPaymentsWithDate = useMemo(() => {
    if (!fixedPayments) return [];

    return fixedPayments.map((fixedPayment) => {
      const { lastPaymentDate, cron } = fixedPayment;

      const startDate = lastPaymentDate?.toDate() || dayjs().startOf('month').toDate();
      const interval = CronExpressionParser.parse(cron, { currentDate: startDate });

      const currentDate = dayjs().startOf('day');
      const nextDate = dayjs(interval.next().toDate());

      const dayCount = nextDate.diff(currentDate, 'days');

      return {
        ...fixedPayment,
        dayCount
      }
    }).sort((a, b) => a.dayCount - b.dayCount)

  }, [fixedPayments]);

  if (!fixedPayments?.length) return null;

  return (
    <View>
      <H3 className="px-4">{t('fixedPayments')}</H3>
      <Carousel
        key={carouselHeight}
        style={{ width: '100%' }}
        width={CARD_W + 16}
        height={CARD_H + 16}
        windowSize={6}
        data={fixedPaymentsWithDate}
        loop={false}
        renderItem={({ item }) => (
          <View 
            className="p-[8px]" 
          >
            <FixedPaymentCard onPress={() => onAddPayment(item)} payment={item} />
          </View>
        )}
      />
    </View>
  );
}

export const FixedPaymentCarousel = memo(FixedPaymentCarouselComponent);
