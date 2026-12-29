import { twMerge } from "tailwind-merge";
import { WhiteCard } from "../white-card/white-card";
import { MenuItem, Item } from "./item";

interface WhiteMenuProps {
  items: MenuItem[];
  className?: string;
}
export function WhiteMenu({ items, className }: WhiteMenuProps) {
  return (
    <WhiteCard style={{ padding: 0 }} className={twMerge('overflow-hidden', className)}>
      {items.map((item, index) => (
        <Item last={index === (items.length - 1)} key={index} item={item}/>
      ))}
    </WhiteCard>
  );
}
