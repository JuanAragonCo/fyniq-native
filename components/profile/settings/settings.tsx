import { Linking, View } from "react-native";
import { H3 } from "../../common/ui/Typography";
import { useTranslation } from "react-i18next";
import PiggyBankIcon from "@/components/common/icons/piggy-bank";
import HouseIcon from "@/components/common/icons/house";
import BellIcon from "@/components/common/icons/bell";
import GearIcon from "@/components/common/icons/gear";
import InvoiceIcon from "@/components/common/icons/invoice";
import { useRouter } from "expo-router";
import { WhiteMenu } from "@/components/common/white-menu/white-menu";

export function Settings() {
  const { t } = useTranslation('common', {keyPrefix: 'profile.settings'})
  const router = useRouter();

  return (
    <View className="px-4 gap-2">
      <H3 className="px-4">Settings</H3>
      <WhiteMenu
        items={[
          {
            label: t('preferences'),
            icon: InvoiceIcon
          },
          {
            label: t('limits'),
            icon: PiggyBankIcon
          },
          {
            label: t('households'),
            icon: HouseIcon,
            onPress: () => router.navigate('/auth/home/profile/household/list')
          },
          {
            label: t('notifications'),
            icon: BellIcon
          },
          {
            label: t('helpAndSupport'),
            icon: GearIcon,
            onPress: () => Linking.openURL('https://fyniqapp.com')
          },
        ]}
      />
    </View>
  );
}
