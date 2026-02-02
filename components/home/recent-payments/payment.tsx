import { P } from "@/components/common/ui/Typography";
import { formatPrice } from "@/modules/common/utils/format";
import { IPayment } from "@/modules/payments/models";
import { View } from "react-native";

interface PaymentProps {
  payment: IPayment;
}
export function Payment({ payment }: PaymentProps) {
  return (
    <View className="flex flex-row items-center bg-[#ffffff18] p-4 rounded-3xl">
      <View className="flex-1">
        {!!payment.name && (
          <P className="font-bold">
            {payment.name}
          </P>
        )}
        <P>
          {payment.paymentDate.format('DD MMM YYYY')}
        </P>
      </View>
      <P className="font-bold text-success">
        {formatPrice(payment.amount)}
      </P>
    </View>
  );
}
