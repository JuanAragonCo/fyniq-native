import { ICategory } from "@/modules/categories/models";
import { IFixedPayment } from "@/modules/fixed-payment/models";
import { create } from "zustand";

interface AddPaymentState {
  addPayment: {
    id?: string;
    amount: number;
    name: string;
    category?: ICategory;
  } | null;
  setPayment: (fixedPayment: IFixedPayment | null) => void
  setPrePayment: (amount: number, name: string) => void
}

export const useAddPaymentState = create<AddPaymentState>(set => ({
  addPayment: null,
  setPrePayment(amount, name) {
    set({addPayment: {name, amount}})
  },
  setPayment(fixedPayment) {
    set({
      addPayment: fixedPayment && {
        id: fixedPayment.id,
        amount: fixedPayment.amount,
        category: fixedPayment.category,
        name: fixedPayment.name
      }
    })
  }
}));
