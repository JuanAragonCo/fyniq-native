import { twMerge } from "tailwind-merge";
import { H4 } from "../ui/Typography";

interface CategoryChipProps {
  children?: React.ReactNode;
  color: string;
  className?: string;
}
export function CategoryChip({children, color, className}: CategoryChipProps) {
  return (
  <H4 numberOfLines={1} style={{backgroundColor: color}} className={twMerge(["p-2 rounded-xl text-[15px] leading-[22px] font-medium text-black", className])}>{children}</H4>
  );
}
