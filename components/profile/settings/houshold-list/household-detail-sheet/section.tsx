import { H3 } from "@/components/common/ui/Typography";
import { MenuItem } from "@/components/common/white-menu/item";
import { WhiteMenu } from "@/components/common/white-menu/white-menu";
import { View } from "react-native"

interface SectionProps {
  title: string;
  items: MenuItem[];
}
export function Section({ title, items }: SectionProps) {
  return (
    <View className="px-4">
      <H3 className="px-3 pb-3">{title}</H3>
      <WhiteMenu
        items={items}
      />
    </View>
  );
}
