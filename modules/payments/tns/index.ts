import { categoryTns } from "@/modules/categories/tns";
import { fixedPaymentTns } from "@/modules/fixed-payment/tns";
import { t } from "@juanaragon-co/transformer";

export const paymentTns = {
  id: t.string('id'),
  name: t.nullableString('name'),
  amount: t.number('amount'),
  paymentDate: t.date('paymentDate'),
  fixedPayment: t.nullableObject(fixedPaymentTns, { key: 'fixedPayment' }),
  category: t.object(categoryTns, {key: 'category'})
}
