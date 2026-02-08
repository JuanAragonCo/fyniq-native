import { BackLayout } from "@/components/common/back-layout";
import HouseIcon from "@/components/common/icons/house";
import { WhiteMenu } from "@/components/common/white-menu/white-menu";
import { useHouseholdsQ } from "@/modules/households/hooks/queries";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";

export function HouseholdList() {

  const { households } = useHouseholdsQ();
  const { t } = useTranslation('common', { keyPrefix: 'profile.households' })

  const items = useMemo(() => {
    if (!households) return []

    return households.map(household => ({
      label: household.name,
      description1: t('nMembers', { n: household.members.length }),
      description2: t('lastUpdated', { lastUpdated: household.updatedAt.format() }),
      icon: HouseIcon
    }))

  }, [households, t]);

  return (
    <BackLayout title="Households">
      <WhiteMenu
        className="m-4"
        items={items}
      />
    </BackLayout>
  );
}
