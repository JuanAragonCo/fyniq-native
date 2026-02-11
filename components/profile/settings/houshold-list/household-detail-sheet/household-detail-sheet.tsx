import { H2 } from "@/components/common/ui/Typography";
import BottomSheet, { BottomSheetScrollView } from "@gorhom/bottom-sheet";
import { forwardRef, useMemo } from "react";
import { useHHDetailState } from "./state";
import { SheetBackdrop } from "@/components/common/sheet-backdrop";
import { SheetBackground } from "@/components/common/sheet-background";
import { useTranslation } from "react-i18next";
import { useHouseholdSummaryQ } from "@/modules/households/hooks/queries/use-household-summary";
import { formatPrice } from "@/modules/common/utils/format";
import { Section } from "./section";
import { View } from "react-native";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { MenuItem } from "@/components/common/white-menu/item";
import { Button } from "@/components/common/ui/Button";
import { Text } from "@/components/common/ui/Text";

const snapPoints = ['60%']

interface HouseholdDetailSheetProps {
  onCancel: () => void;
}

export const HouseholdDetailSheet = forwardRef<BottomSheet, HouseholdDetailSheetProps>(function HouseholdDetailSheet({onCancel}, ref) {
  const household = useHHDetailState(s => s.household);
  const { summary } = useHouseholdSummaryQ(household!);
  const { t } = useTranslation('common', { keyPrefix: 'profile.householdDetail' })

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

  return (
    <BottomSheet snapPoints={snapPoints} index={-1} backgroundComponent={SheetBackground} backdropComponent={SheetBackdrop} ref={ref}>
      {!!household && (
        <BottomSheetScrollView>
          <H2 className="px-4 text-center">{household.name}</H2>
          <View className="flex-col gap-4">
            <Section
              title={t('detail')}
              items={[{
                label: t('generalBalance'),
                display: summary ? formatPrice(summary.totalSpent).toString() : '--'
              }]}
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
          <View className="p-4 mt-8 gap-2">
            <Button variant="destructive-fill">
              <Text>{t('leaveHousehold')}</Text>
            </Button>
            <Button variant="destructive">
              <Text>{t('deleteHousehold')}</Text>
            </Button>
            <Button onPress={onCancel} variant="secondary">
              <Text>{t('cancel')}</Text>
            </Button>
          </View>
          <View className="min-h-[100px]"/>
        </BottomSheetScrollView>
      )}
    </BottomSheet>
  );
})
