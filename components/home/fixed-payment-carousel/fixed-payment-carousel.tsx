import { H3 } from "@/components/common/ui/Typography";
import { useTranslation } from "react-i18next";
import { Dimensions, View } from 'react-native';
import Carousel from "react-native-reanimated-carousel";
import { CARD_H, CARD_W, FixedPaymentCard } from "./card/card";
import { useListFixedPaymentsQ } from "@/modules/fixed-payment/hooks/query/list-payments";
import { memo, useMemo } from "react";
import { IFixedPayment } from "@/modules/fixed-payment/models";
import type { IPayment } from "@/modules/payments/models";
import { getCardStatus } from "@/modules/fixed-payment/utils/status";
import { useAddPaymentM } from "@/modules/payments/hooks/mutations/add-payment";
import dayjs from "dayjs";
import CronExpressionParser from "cron-parser";
import { useGlobalState } from "@/modules/common/state";

export const screenWidth = Dimensions.get('screen').width;

interface FixedPaymentCarouselProps {
  todayPayments: IPayment[];
  onAddPayment: (payment: IFixedPayment) => void;
}
function FixedPaymentCarouselComponent({ onAddPayment, todayPayments }: FixedPaymentCarouselProps) {
  const { t } = useTranslation('common', { keyPrefix: 'dashboard' });
  const { fixedPayments } = useListFixedPaymentsQ(null);
  const { addPayment } = useAddPaymentM();
  const carouselHeight = 170
  const household = useGlobalState(s => s.selectedHousehold);

  const fixedPaymentsWithDate = useMemo(() => {
    if (!fixedPayments  || !household) return [];

    return fixedPayments.map((fixedPayment) => {


      const cronExpr = CronExpressionParser.parse(fixedPayment.cron, {startDate: household.lastExecution.toDate()});

      const currentDate = dayjs().startOf('day');
      const nextDate = dayjs(cronExpr.next().toDate());

      const dayCount = nextDate.diff(currentDate, 'days');

      return {
        ...fixedPayment,
        status: getCardStatus(fixedPayment, todayPayments, currentDate),
        dayCount
      }
    }).sort((a, b) => {
      const byStatus = Number(b.status === 'pending') - Number(a.status === 'pending');
      return byStatus || a.dayCount - b.dayCount;
    })

  }, [fixedPayments, household, todayPayments]);

  if (!fixedPayments?.length) return null;

  return (
    <View>
      <H3 className="px-card">{t('fixedPayments')}</H3>
      <Carousel
        key={carouselHeight}
        style={{ width: screenWidth, alignSelf: 'stretch' }}
        width={CARD_W + 16}
        height={CARD_H + 16}
        windowSize={6}
        data={fixedPaymentsWithDate}
        loop={false}
        renderItem={({ item }) => (
          <View 
            className="p-[8px]" 
          >
            <FixedPaymentCard
              payment={item}
              onPress={() => onAddPayment(item)}
              onSkip={() => addPayment({
                amount: 0,
                fixedPaymentId: item.id,
                name: item.name,
                categoryId: item.category.id,
                paymentDate: new Date(),
              })}
            />
          </View>
        )}
      />
    </View>
  );
}

export const FixedPaymentCarousel = memo(FixedPaymentCarouselComponent);
