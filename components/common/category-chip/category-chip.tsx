import { H4 } from "../ui/Typography";

interface CategoryChipProps {
  children?: React.ReactNode;
  color: string;
}
export function CategoryChip({children, color}: CategoryChipProps) {
  return (
  <H4 style={{backgroundColor: color}} className="p-2 rounded-xl text-black">{children}</H4>
  );
}
