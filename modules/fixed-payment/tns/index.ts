import { categoryTns } from "@/modules/categories/tns";
import { t } from "@juanaragon-co/transformer";

export const fixedPaymentTns = {
  id: t.string('id'),
  amount: t.number('amount'),
  reference: t.nullableString('reference'),
  url: t.nullableString('url'),
  category: t.object(categoryTns, { key: 'category' }),
  name: t.string('name'),
  cron: t.string('cron'),
  lastPaymentDate: t.nullableDate('lastPaymentDate')
};

export const fixedPaymentCardTns = { 
  ...fixedPaymentTns,
  payments: t.array(t.object({
    id: t.string('id'),
    amount: t.number('amount'),
    paymentDate: t.date('paymentDate'),
  }), { key: 'payments', defaultValue: [] }),
}

