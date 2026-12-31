import { Linking, View } from "react-native";
import { H3 } from "../../common/ui/Typography";
import { useTranslation } from "react-i18next";
import HouseIcon from "@/components/common/icons/house";
import GearIcon from "@/components/common/icons/gear";
import InvoiceIcon from "@/components/common/icons/invoice";
import { useRouter } from "expo-router";
import { WhiteMenu } from "@/components/common/white-menu/white-menu";
import { useGlobalState } from "@/modules/common/state";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialIcons";

interface SettingsProps {
  onOpenTheme: () => void;
}

export function Settings({ onOpenTheme }: SettingsProps) {
  const { t } = useTranslation('common', {keyPrefix: 'profile.settings'})
  const router = useRouter();
  const household = useGlobalState(s => s.selectedHousehold);

  return (
    <View className="px-card gap-sm">
      <H3 className="px-card">Settings</H3>
      <WhiteMenu
        items={[
          {
            label: t('preferences'),
            icon: InvoiceIcon,
            onPress: () => household ? router.navigate({
              pathname: '/auth/home/profile/household/[id]',
              params: {
                id: household.id
              }
            }) : router.navigate('/auth/home/profile/household/list')
          },
          {
            label: t('payments'),
            icon: ({ color }) =>  <MaterialCommunityIcons name="payments" size={22} color={color} />,
            onPress: () => router.navigate('/auth/home/profile/payments/list')
          },
          {
            label: t('households'),
            icon: HouseIcon,
            onPress: () => router.navigate('/auth/home/profile/household/list')
          },
          {
            label: t('theme.title'),
            icon: ({ color }) => <MaterialCommunityIcons name="palette" size={22} color={color} />,
            onPress: onOpenTheme
          },
          // {
          //   label: t('notifications'),
          //   icon: BellIcon
          //   disabled: true
          // },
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
