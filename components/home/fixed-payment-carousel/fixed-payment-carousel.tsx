import { H2 } from "@/components/common/ui/Typography";
import { useTranslation } from "react-i18next";
import { Dimensions, View } from 'react-native';
import Carousel from "react-native-reanimated-carousel";
import { FixedPaymentCard } from "./card/card";
import { useListFixedPaymentsQ } from "@/modules/fixed-payment/hooks/query/list-payments";

export const screenWidth = Dimensions.get('screen').width;

export function FixedPaymentCarousel() {
  const { t } = useTranslation('common', { keyPrefix: 'dashboard' });
  const { fixedPayments } = useListFixedPaymentsQ();
  console.log({fixedPayments})


  return (
    <View>
      <H2 className="px-4">{t('fixedPayments')}</H2>
      <Carousel
        style={{width: '100%'}}
        width={200}
        windowSize={6}
        data={fixedPayments || []}
        loop={false}
        renderItem={({item}) => (
          <View className="w-[200] p-2">
            <FixedPaymentCard payment={item}/>
          </View>
        )}
      />
    </View>
  );
}
