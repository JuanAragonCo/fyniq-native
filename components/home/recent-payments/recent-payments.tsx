import { H3, P } from "@/components/common/ui/Typography";
import { useRecentPaymentsQ } from "@/modules/payments/hooks/query";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { Payment } from "./payment";

interface RecentPaymentsProps {
  includeFixed: boolean;
}
export function RecentPayments({ includeFixed }: RecentPaymentsProps) {
  const { t } = useTranslation('common', { keyPrefix: 'dashboard' })
  const { recentPayments } = useRecentPaymentsQ();

  return (
    <View className="px-4">
      <H3>{t('recentPayments')}</H3>
      <View className="flex flex-col gap-4 mt-2">
        {recentPayments?.length ? recentPayments.filter(payment => includeFixed ? true : payment.fixedPayment === null).map(payment => (
          <Payment payment={payment} key={payment.id} />
        )) : (
          <P className="text-center p-4">
            {t('noRecentPayments')}
          </P>
        )}
      </View>
    </View>
  );
}
