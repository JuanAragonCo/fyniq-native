import { BackLayout } from "@/components/common/back-layout";
import { useHouseholdSummaryQ } from "@/modules/households/hooks/queries/use-household-summary";
import { View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useHouseholdsQ } from "@/modules/households/hooks/queries";
import { useMemo, useRef } from "react";
import { Section } from "../section";
import { formatPrice } from "@/modules/common/utils/format";
import { MenuItem } from "@/components/common/white-menu/item";
import { useTranslation } from "react-i18next";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { Button } from "@/components/common/ui/Button";
import { Text } from '@/components/common/ui/Text';
import { useListCategoryQ } from "@/modules/categories/hooks/query/list-category";
import { doubleList } from "@/modules/common/utils/array/double-list/double-list";
import { AddCategorySheet } from "./add-category-sheet";
import BottomSheet from "@gorhom/bottom-sheet";

export function HouseholdDetail() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { summary } = useHouseholdSummaryQ(id!)
  const { households } = useHouseholdsQ();
  const { categories } = useListCategoryQ(id);
  const { t } = useTranslation('common', { keyPrefix: 'profile.householdDetail' })
  const router = useRouter();
  const addCategoryRef = useRef<BottomSheet>(null);
  const household = useMemo(() => {
    if (!households) return;
    return households.find(hh => hh.id === id)
  }, [households, id]);

  const categoryItems: MenuItem[] = useMemo(() => {
    if (!categories) return [];

    return [...doubleList(categories).map(([cat1, cat2]) => ({
      label: cat1.name,
      color: cat1.color,
      label2: cat2?.name || '--',
      color2: cat2?.color || '#fff',
    })),
    {
      label: t('createCategory'),
      icon: ({ color }: { color?: string }) => <MaterialCommunityIcons color={color} name="plus-circle-outline" size={22} />,
      button: true,
      onPress: () => addCategoryRef.current?.expand()
    }];

  }, [categories, t]);

  const memberItems: MenuItem[] = useMemo(() => {
    if (!household) return [];
    return [...household.members.map(member => ({
      label: member.firstName,
      display: t('member')
    })), {
      label: t('inviteMember'),
      icon: ({ color }: { color?: string }) => <MaterialCommunityIcons color={color} name="plus-circle-outline" size={22} />,
      button: true
    }]

  }, [household, t])

  if (!household) return null;

  return (
    <View className="flex-1">
      <BackLayout title={household.name}>
        <View className="py-4">
          <View className="flex-col gap-4">
            <Section
              title={t('detail')}
              items={[{
                label: t('generalBalance'),
                display: summary ? formatPrice(summary.totalSpent).toString() : '--'
              }]}
            />
            <Section
              title={t('categories')}
              items={categoryItems}
            />
            <Section
              title={t('members')}
              items={memberItems}
            />
            <Section
              title={t('settings')}
              items={[
                {
                  label: t('rename'),
                }
              ]}
            />
          </View>
          <View className="p-4 mt-8 gap-3">
            <Button variant="destructive-fill">
              <Text>{t('leaveHousehold')}</Text>
            </Button>
            <Button variant="destructive">
              <Text>{t('deleteHousehold')}</Text>
            </Button>
            <Button onPress={() => router.back()} variant="secondary">
              <Text>{t('cancel')}</Text>
            </Button>
          </View>
          <View className="min-h-[100px]" />
        </View>
      </BackLayout>
      <AddCategorySheet onClose={() => addCategoryRef.current?.close()} ref={addCategoryRef} />
    </View>
  );
}
