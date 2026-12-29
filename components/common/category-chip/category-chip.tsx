import { twMerge } from "tailwind-merge";
import { H4 } from "../ui/Typography";
import { appStyle } from "@/modules/common/consts/style";

interface CategoryChipProps {
  children?: React.ReactNode;
  color: string;
  className?: string;
}
export function CategoryChip({children, color, className}: CategoryChipProps) {
  return (
  <H4 numberOfLines={1} style={{ backgroundColor: color, fontSize: appStyle.typography.body.size, lineHeight: appStyle.typography.body.lineHeight }} className={twMerge(["p-2 rounded-xl font-medium text-black", className])}>{children}</H4>
  );
}
