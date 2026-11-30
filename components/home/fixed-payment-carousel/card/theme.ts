import { Dimensions } from "react-native";
import { appStyle } from "@/modules/common/consts/style";

const { width } = Dimensions.get("window");

export const fixedPaymentCardTheme = {
  size: {
    width: Math.min(width * 0.69, 420),
    height: 240,
    categoryIcon: 18,
    toggle: 28,
  },
  spacing: {
    padding: appStyle.spacing.card,
    menuPadding: 12,
    section: 8,
    content: 4,
    action: 8,
    footerTop: 8,
  },
  radius: {
    card: appStyle.radius.card,
  },
  color: {
    categoryFallback: "#fff",
    paid: "#4b5563",
    overdue: "#ef4444",
  },
  typography: {
    amount: appStyle.typography.paymentAmount.size,
    amountLineHeight: appStyle.typography.paymentAmount.lineHeight,
    detail: appStyle.typography.cardDetail.size,
    name: appStyle.typography.cardName.size,
  },
  border: {
    width: 1,
  },
  className: {
    category: "p-2 rounded-xl text-sm",
  },
} as const;
