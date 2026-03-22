import { BackLayout } from "@/components/common/back-layout";
import HouseIcon from "@/components/common/icons/house";
import { WhiteMenu } from "@/components/common/white-menu/white-menu";
import { useHouseholdsQ } from "@/modules/households/hooks/queries";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { MenuItem } from "@/components/common/white-menu/item";
import { useRouter } from "expo-router";

export function HouseholdList() {

  const { households } = useHouseholdsQ();
  const { t } = useTranslation('common', { keyPrefix: 'profile.households' })
  const router = useRouter();

  const items = useMemo(() => {
    if (!households) return []

    return [
      ...households.map(household => ({
        label: household.name,
        description1: t('nMembers', { count: household.members.length }),
        description2: t('lastUpdated', { lastUpdated: household.updatedAt.format('D MMM YYYY') }),
        icon: HouseIcon,
        onPress: () => {
          router.navigate({
            pathname: './[id]',
            params: {
              id: household.id
            }
          })


        }
      })),
      {
        label: t('addHousehold'),
        icon: ({ color }: { color: string }) => <MaterialCommunityIcons color={color} name='plus-circle-outline' size={22} />,
        button: true,
        onPress: () => router.replace('/auth/quick-start')
      }
    ]

  }, [households, t, router]) as MenuItem[];

  return (
      <BackLayout title="Households">
        <WhiteMenu
          className="m-4"
          items={items}
        />
      </BackLayout>
  );
}
