import { H3, P } from "@/components/common/ui/Typography";
import { Payment } from "@/components/home/recent-payments/payment";
import { useGlobalState } from "@/modules/common/state";
import { useDeletePaymentM } from "@/modules/payments/hooks/mutations/del-payment";
import { useListAllPaymentsQ } from "@/modules/payments/hooks/query/list-all";
import { IPayment } from "@/modules/payments/models";
import { LinearGradient as RNLinearGradient } from "expo-linear-gradient";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { SectionList as RNSectionList, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Reanimated, { Extrapolation, interpolate, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { Header } from "@/components/common/header";
import { BackHeader } from "@/components/common/back-layout/header";

const LinearGradient = Reanimated.createAnimatedComponent(RNLinearGradient)
const SectionList = Reanimated.createAnimatedComponent(RNSectionList) as unknown as typeof RNSectionList


export function ListPaymentsScreen() {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation('common', { keyPrefix: 'listPayments' });
  const { paymentsPage, fetchNextPage, isFetching } = useListAllPaymentsQ(null);
  const { deletePayment } = useDeletePaymentM();
  const hhId = useGlobalState(s => s.selectedHousehold);

  const offsetY = useSharedValue(0);
  const scrollHandler = useAnimatedScrollHandler(event => {
    offsetY.value = event.contentOffset.y;
  });
  const shadowStyle = useAnimatedStyle(() => ({
    opacity: interpolate(offsetY.value, [0, 10], [0, 1], Extrapolation.CLAMP)
  }))

  const handleDelete = (id: string) => () => {
    deletePayment({
      id,
      hhId: hhId!.id
    })
  }

  const sections = useMemo(() => {

    const sectionMap = new Map();

    function formatLabel(payment: IPayment) {
      return payment.paymentDate.format('MMM DD YYYY')
    }

    paymentsPage?.pages.forEach(page => {
      page.data.forEach(payment => {
        const label = formatLabel(payment);
        const current: IPayment[] = sectionMap.get(label) || [];
        current.push(payment);
        sectionMap.set(label, current);
      });
    });

    return Array.from(sectionMap.entries()).map(([formatDate, data]) => ({ formatDate, data })) as {formatDate: string, data: IPayment[]}[];
  }, [paymentsPage])


  return (
    <View className="flex-1 bg-background-dark">
        <Header
          progress={offsetY}
          paddingTop={insets.top}
          subComponent={() => <BackHeader title={t('listPayments')}/>}
        />
      <View className="flex-1">
        <LinearGradient style={[shadowStyle, { width: '100%', height: 32, position: 'absolute', left: 0, top: 0 }]} colors={["#060411", "#141221", "#141221"]} start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 1 }} />
        <SectionList
          onScroll={scrollHandler}
          onEndReached={() => fetchNextPage()}
          className="flex-1"
          ListFooterComponent={() =>
            isFetching ? (
              <View className='p-4'>
                <P className='text-center'>{t('fetching')}</P>
              </View>
            ) : null

          }
          contentContainerStyle={{ paddingBottom: 120 }}
          renderSectionHeader={({ section: { formatDate } }) => <H3 className="py-2 px-4">{formatDate}</H3>}
          renderItem={({ item }) => (
            <View className="px-2">
              <Payment payment={item} onDelete={handleDelete(item.id)} />
            </View>
          )}
          sections={sections}
        />
      </View>
    </View>
  );
}
