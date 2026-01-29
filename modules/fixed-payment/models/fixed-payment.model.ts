export interface IFixedPayment {
  id: string;
  amount: number;
  reference: string | null;
  url: string | null;
  category: {
    name: string;
    id: string;
  };
  name: string;
  isPayed: boolean;
}
