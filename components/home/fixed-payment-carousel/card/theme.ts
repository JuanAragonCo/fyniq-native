import { Dimensions } from "react-native";
import { appStyle } from "@/modules/common/consts/style";

const { width } = Dimensions.get("window");

export const fixedPaymentCardTheme = {
  size: {
    width: Math.min(width * 0.69, appStyle.size.fixedPaymentCard.maxWidth),
    height: appStyle.size.fixedPaymentCard.height,
    categoryIcon: 18,
    toggle: 28,
  },
  spacing: {
    padding: appStyle.spacing.card,
    menuPadding: appStyle.spacing.md,
    section: appStyle.spacing.sm,
    content: appStyle.spacing.xs,
    action: appStyle.spacing.sm,
    footerTop: appStyle.spacing.sm,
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
    amount: appStyle.typography.cardAmount.size,
    amountLineHeight: appStyle.typography.cardAmount.lineHeight,
    detail: appStyle.typography.detail.size,
    detailLineHeight: appStyle.typography.detail.lineHeight,
    name: appStyle.typography.cardName.size,
    nameLineHeight: appStyle.typography.cardName.lineHeight,
  },
  border: {
    width: appStyle.size.hairline,
  },
  className: {
    category: "p-sm rounded-xl text-caption leading-caption",
  },
} as const;
