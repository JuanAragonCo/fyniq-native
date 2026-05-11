import { BackButton } from "@/components/common/back-layout/back-button";
import { H2, H3, P } from "@/components/common/ui/Typography";
import { Payment } from "@/components/home/recent-payments/payment";
import { useGlobalState } from "@/modules/common/state";
import { useDeletePaymentM } from "@/modules/payments/hooks/mutations/del-payment";
import { useListAllPaymentsQ } from "@/modules/payments/hooks/query/list-all";
import { IPayment } from "@/modules/payments/models";
import { useRouter } from "expo-router";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { SectionList, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";


export function ListPaymentsScreen() {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation('common', { keyPrefix: 'listPayments' });
  const { paymentsPage, fetchNextPage, isFetching } = useListAllPaymentsQ(null);
  const { deletePayment } = useDeletePaymentM();
  const hhId = useGlobalState(s => s.selectedHousehold);
  const router = useRouter();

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

    return Array.from(sectionMap.entries()).map(([formatDate, data]) => ({ formatDate, data }));
  }, [paymentsPage])


  return (
    <View className="flex-1 bg-background">
      <View className="bg-background-dark" style={{ paddingTop: insets.top }}>
        <View className="items-center justify-center w-full p-2">
          <BackButton onPress={() => router.back()} className="absolute top-1/2 -translate-y-1/2 left-2" />
          <H2 className="text-center">{t('listPayments')}</H2>
        </View>
      </View>
      <SectionList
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
  );
}
