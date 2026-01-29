import { Card } from "@/components/common/card";
import { H3, H4, P } from "@/components/common/ui/Typography";
import { formatPrice } from "@/modules/common/utils/format";
import { IFixedPayment } from "@/modules/fixed-payment/models";
import Entypo from "@expo/vector-icons/Entypo";
import { Pressable, View } from "react-native";
import { CardToggle } from "./toggle";
import { useAddPaymentM } from "@/modules/payments/hooks/mutations/add-payment";

interface FixedPaymentCardProps {
  payment: IFixedPayment;
}
export function FixedPaymentCard({ payment: { category, name, amount, isPayed, id } }: FixedPaymentCardProps) {

  const { addPayment } = useAddPaymentM();

  const handlePay = () => {
    addPayment({
      amount,
      categoryId: category.id,
      name,
      fixedPaymentId: id
    });
  }

  return (
      <Card className="w-full p-4 flex flex-col gap-4">
        <View className="flex-row w-full items-center justify-between">
          <H4 className="bg-popover p-2 rounded-xl">{category.name}</H4>
          <Pressable>
            <Entypo size={28} color="white" name="dots-three-vertical" />
          </Pressable>
        </View>
        <View>
          <H3>{name}</H3>
          <P>{formatPrice(amount)}</P>
          <P>Vence en 2 dias</P>
        </View>
        <View className="flex-row justify-end">
          <Pressable disabled={isPayed} onPress={handlePay}>
            <CardToggle value={isPayed} />
          </Pressable>
        </View>
      </Card>
  );
}
