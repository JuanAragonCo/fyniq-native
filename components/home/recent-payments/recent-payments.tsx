import { H3, P } from "@/components/common/ui/Typography";
import { useRecentPaymentsQ } from "@/modules/payments/hooks/query";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { Payment } from "./payment";
import { useDeletePaymentM } from "@/modules/payments/hooks/mutations/del-payment";

interface RecentPaymentsProps {
  includeFixed: boolean;
  hhId: string;
}
export function RecentPayments({ includeFixed, hhId }: RecentPaymentsProps) {
  const { t } = useTranslation('common', { keyPrefix: 'dashboard' })
  const { recentPayments } = useRecentPaymentsQ();
  const { deletePayment } = useDeletePaymentM();

  return (
    <View className="px-card">
      <H3>{t('recentPayments')}</H3>
      <View className="flex flex-col mt-sm">
        {recentPayments?.length ? recentPayments.filter(payment => includeFixed ? true : payment.fixedPayment === null).map(payment => (
          <Payment onDelete={() => deletePayment({id: payment.id, hhId})} payment={payment} key={payment.id} />
        )) : (
          <P className="text-center p-card">
            {t('noRecentPayments')}
          </P>
        )}
      </View>
    </View>
  );
}
