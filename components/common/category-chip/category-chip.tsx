import { cn } from "@/lib/utils";
import { H4 } from "../ui/Typography";
import { appStyle } from "@/modules/common/consts/style";

interface CategoryChipProps {
  children?: React.ReactNode;
  color: string;
  className?: string;
}
export function CategoryChip({children, color, className}: CategoryChipProps) {
  return (
  <H4 numberOfLines={1} style={{ backgroundColor: color, fontSize: appStyle.typography.body.size, lineHeight: appStyle.typography.body.lineHeight }} className={cn("p-sm rounded-xl font-medium text-black", className)}>{children}</H4>
  );
}
