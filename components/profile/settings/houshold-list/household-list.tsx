import { BackLayout } from "@/components/common/back-layout";
import HouseIcon from "@/components/common/icons/house";
import { WhiteMenu } from "@/components/common/white-menu/white-menu";
import { useHouseholdsQ } from "@/modules/households/hooks/queries";
import { useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { MenuItem } from "@/components/common/white-menu/item";
import { HouseholdDetailSheet } from "./household-detail-sheet";
import BottomSheet from "@gorhom/bottom-sheet";
import { useHHDetailState } from "./household-detail-sheet/state";

export function HouseholdList() {

  const { households } = useHouseholdsQ();
  const { t } = useTranslation('common', { keyPrefix: 'profile.households' })
  const householdDetailRef = useRef<BottomSheet>(null);
  const setHousehold = useHHDetailState(s => s.setHousehold);

  const items = useMemo(() => {
    if (!households) return []

    return [
      ...households.map(household => ({
        label: household.name,
        description1: t('nMembers', { count: household.members.length }),
        description2: t('lastUpdated', { lastUpdated: household.updatedAt.format('D MMM YYYY') }),
        icon: HouseIcon,
        onPress: () => {
          setHousehold(household);
          householdDetailRef.current?.expand();
        }
      })),
      {
        label: t('addHousehold'),
        icon: ({ color }: { color: string }) => <MaterialCommunityIcons color={color} name='plus-circle-outline' size={22} />,
        button: true
      }
    ]

  }, [households, t, setHousehold]) as MenuItem[];

  return (
    <>
      <BackLayout title="Households">
        <WhiteMenu
          className="m-4"
          items={items}
        />
      </BackLayout>
      <HouseholdDetailSheet
        onCancel={() => householdDetailRef.current?.close()}
        ref={householdDetailRef}
      />
    </>
  );
}
