import { create } from "zustand";

interface GlobalPaymentState {
  addValue: (id: string, newValue: number) => void;
  clear: () => void;
  payments: {
    [paymentId: string]: number | undefined | null
  },
  hasPayments: boolean
}

export const useGPaymentState = create<GlobalPaymentState>(set => ({
  addValue(id, value) {
    set((state) => {

      const newPayments = {
        ...state.payments,
        [id]: state.payments[id] === value ? null : value
      }

      const hasPayments = Object.values(newPayments).some(payment => typeof payment === 'number');


      return {
        payments: newPayments,
        hasPayments
      }
    })
  },
  clear() {
    set({payments: {}, hasPayments: false})
  },
  payments: {},
  hasPayments: false
}));
