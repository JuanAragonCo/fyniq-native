import { ICategory } from "@/modules/categories/models";
import { IFixedPaymentCard } from "@/modules/fixed-payment/models";
import { create } from "zustand";

interface AddPaymentState {
  addPayment: {
    id: string;
    amount: number;
    name: string;
    category: ICategory;
  } | null;
  setPayment: (fixedPayment: IFixedPaymentCard | null) => void
}

export const useAddPaymentState = create<AddPaymentState>(set => ({
  addPayment: null,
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
