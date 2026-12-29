import { SafeAreaView } from "react-native-safe-area-context";
import { H1, P } from "../common/ui/Typography";
import { useProfileQ } from "@/modules/profile/hooks/query";
import { Loading } from "../common/loading";
import { View } from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Button } from "../common/ui/Button";
import { Text } from "../common/ui/Text";


export function QuickStart() {

  const { profile } = useProfileQ();
  const router = useRouter();
  const { t } = useTranslation('common', { keyPrefix: 'quickstart' })

  if (profile === undefined) {
    return <Loading />
  }

  return (
    <SafeAreaView className="flex-1 bg-background-dark">
      <View className="p-card flex-col gap-md flex-1">
        <H1 className="text-center">{t('welcomeToFyniq')}</H1>
        <P className="text-center">
          {t('fyniqWillHelpYou')}
        </P>
      </View>
      <View className="flex-col gap-card items-stretch w-full p-card">
        <P className="text-center">
          {t('toUseFyniq')}
        </P>
        <P className="text-center">
          {t('householdsAre')}
        </P>
        <Button onPress={() => router.push('./create?quickstart=true')}>
          <Text>{t('getStarted')}</Text>
        </Button>
      </View>
    </SafeAreaView>
  );
}
