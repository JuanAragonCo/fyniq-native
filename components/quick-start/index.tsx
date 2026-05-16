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
      <View className="p-4 flex-col gap-3 flex-1">
        <H1 className="text-center">{t('welcomeToFyniq')}</H1>
        <P className="text-center">
          {t('fyniqWillHelpYou')}
        </P>
      </View>
      <View className="flex-col gap-4 items-stretch w-full p-4">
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
