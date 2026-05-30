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
import { useGlobalState } from "@/modules/common/state";
import { cronDays } from "@/modules/common/utils/cron/cron-format";

export const screenWidth = Dimensions.get('screen').width;

interface FixedPaymentCarouselProps {
  onAddPayment: (payment: IFixedPayment) => void;
}
function FixedPaymentCarouselComponent({ onAddPayment }: FixedPaymentCarouselProps) {
  const { t } = useTranslation('common', { keyPrefix: 'dashboard' });
  const { fixedPayments } = useListFixedPaymentsQ(null);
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
        dayCount
      }
    }).sort((a, b) => {
        if (a.isPayed && !b.isPayed) return 1;
        if (!a.isPayed && b.isPayed) return -1;

        function leftTime(cron: string) {
          const cronExpr = CronExpressionParser.parse(cron, {startDate: household!.lastExecution.toDate()});
          const nextPayment = cronExpr.next();

          return nextPayment.getTime() - Date.now();
        }

        const aDays = leftTime(a.cron);
        const bDays = leftTime(b.cron);

        return aDays - bDays;
    })

  }, [fixedPayments, household]);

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
