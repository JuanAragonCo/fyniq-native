import { H3, P } from "@/components/common/ui/Typography";
import { Payment } from "@/components/home/recent-payments/payment";
import { useGlobalState } from "@/modules/common/state";
import { useDeletePaymentM } from "@/modules/payments/hooks/mutations/del-payment";
import { useListAllPaymentsQ } from "@/modules/payments/hooks/query/list-all";
import { IPayment } from "@/modules/payments/models";
import { useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import { SectionList as RNSectionList, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Reanimated, { useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';
import { getHeaderHeight, Header } from "@/components/common/header";
import { BackHeader } from "@/components/common/back-layout/header";
import { ScrollShadow } from "@/components/common/scroll-shadow";
import { KeyboardView } from "@/modules/common/hooks/use-keyboard/view";
import BottomSheet from "@gorhom/bottom-sheet";
import { FilterSheet } from "./filter-sheet";
import { useFilterState } from "./filter-state";
import { useAppTheme } from "@/modules/common/theme/use-app-theme";
import { themeColorValue } from "@/modules/common/theme/themes";

const SectionList = Reanimated.createAnimatedComponent(RNSectionList) as unknown as typeof RNSectionList


export function ListPaymentsScreen() {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation('common', { keyPrefix: 'listPayments' });
  const filters = useFilterState(s => s.filters);
  const { paymentsPage, fetchNextPage, isFetching } = useListAllPaymentsQ(null, filters);
  const { deletePayment } = useDeletePaymentM();
  const hhId = useGlobalState(s => s.selectedHousehold);
  const filterRef = useRef<BottomSheet>(null);
  const { colors } = useAppTheme();
  const mutedColor = themeColorValue(colors.mutedForeground);


  const offsetY = useSharedValue(0);
  const scrollHandler = useAnimatedScrollHandler(event => {
    offsetY.value = event.contentOffset.y;
  });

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

    return Array.from(sectionMap.entries()).map(([formatDate, data]) => ({ formatDate, data })) as { formatDate: string, data: IPayment[] }[];
  }, [paymentsPage])


  return (
    <>

      <View className="flex-1 bg-background-dark">
        <Header
          progress={offsetY}
          paddingTop={insets.top}
          subComponent={() => (
            <BackHeader showMarker={!!filters.search || !!filters.fixedPaymentId || !!filters.categoryId} customButtonIcon="magnifying-glass" customButtonPress={() => filterRef.current?.expand()} title={t('listPayments')} />
          )}
        />
        <View className="flex-1">
          <ScrollShadow progress={offsetY} />
          <SectionList
            ListEmptyComponent={<View className="flex-1 p-card">{isFetching ? null : <P style={{ color: mutedColor }} className="text-center">{t('paymentsNotFound')}</P>}</View>}
            onScroll={scrollHandler}
            onEndReached={() => !isFetching && fetchNextPage()}
            className="flex-1"
            ListFooterComponent={() =>
              isFetching ? (
                <View className='p-card'>
                  <P style={{ color: mutedColor }} className='text-center'>{t('fetching')}</P>
                </View>
              ) : null

            }
            contentContainerStyle={{ paddingTop: getHeaderHeight(insets.top, true), paddingBottom: 120 }}
            renderSectionHeader={({ section: { formatDate } }) => <H3 className="py-sm px-card">{formatDate}</H3>}
            renderItem={({ item }) => (
              <View className="px-sm">
                <Payment payment={item} onDelete={handleDelete(item.id)} />
              </View>
            )}
            sections={sections}
          />
          <KeyboardView />
        </View>
      </View>
      <FilterSheet onClose={() => filterRef.current?.close()} ref={filterRef} />
    </>
  );
}
