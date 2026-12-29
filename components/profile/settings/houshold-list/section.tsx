import { H3 } from "@/components/common/ui/Typography";
import { MenuItem } from "@/components/common/white-menu/item";
import { WhiteMenu } from "@/components/common/white-menu/white-menu";
import { View } from "react-native"

interface SectionProps {
  title: string;
  items: MenuItem[];
  twoColumn?: boolean;
}
export function Section({ title, items, twoColumn }: SectionProps) {
  const mid = Math.floor(items.length / 2)
  return (
    <View className="px-card">
      <H3 className="px-md pb-md">{title}</H3>
      {twoColumn ? (
        <View className="flex-row gap-card">
          <WhiteMenu
            className="flex-1"
            items={items.slice(0, mid)}
          />
          <WhiteMenu
            className="flex-1"
            items={items.slice(mid)}
          />
        </View>
      ) : (
      <WhiteMenu
        items={items}
      />
      )}
    </View>
  );
}
