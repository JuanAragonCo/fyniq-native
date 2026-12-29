import { Alert, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Bg } from "../common/bg";
import { useHouseholdByCodeQ } from "@/modules/households/hooks/queries/household-by-code";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { HouseholdLogo } from "../common/hh-logo/hh-logo";
import { H1, P } from "../common/ui/Typography";
import { Button } from "../common/ui/Button";
import { Text } from "../common/ui/Text";
import { useTranslation } from "react-i18next";
import { useJoinHouseholdM } from "@/modules/households/hooks/mutations/join";
import _ from 'lodash'

export function JoinScreen() {

  const { code } = useLocalSearchParams();
  const { household, error, isLoading } = useHouseholdByCodeQ(code as string);
  const { join, isJoining } = useJoinHouseholdM();
  const insets = useSafeAreaInsets();
  const { t } = useTranslation('common', { keyPrefix: 'join' })
  const router = useRouter();

  const onCancel = () => router.replace('/auth/home/dashboard/main');

  const handleJoin = () => {
    if (typeof code !== 'string') throw new Error('Invalid code');
    join({ code }).then(() => {
      router.replace('/auth/home/dashboard/main')
    }).catch(err => {
        const message = _.at(err, 'response.data.message')
        if (message[0]) {
          Alert.alert(message[0])
        } else {
          Alert.alert(t('thereWasAnError'))
        }
    });
  }

  if (isLoading) return (
    <Bg>
      <View className="flex-1 justify-center items-center">
        <P>Loading...</P>
      </View>
    </Bg>
  );

  if (error) return (
    <Bg>
      <View className="flex-1 justify-center items-center">
        <P>{t('invalidCode')}</P>
        <Button className="mt-card" onPress={onCancel}>
          <Text>{t('backToSafety')}</Text>
        </Button>
      </View>
    </Bg>
  )


  return (
    <Bg>
      <View style={{ paddingTop: insets.top + 16, paddingBottom: insets.bottom + 16 }} className="justify-center items-center p-card gap-card flex-1">
        <H1>{household?.name}</H1>
        <HouseholdLogo uri={household?.image || null} />
        <View className="flex-1">
          <P className="text-center">
            {t('youWereInvited', { household: household?.name })}
          </P>
          <P className="text-center">
            {t('youCanStart')}
          </P>
        </View>
        <View className="mt-card flex-col gap-sm">
          <Button disabled={isJoining} onPress={handleJoin}>
            {isJoining ? (
              <Text>{t('joining')}</Text>
            ) : (
              <Text>{t('join', { household: household!.name })}</Text>
            )}
          </Button>
          <Button onPress={onCancel} variant="ghost">
            <Text>{t('cancel')}</Text>
          </Button>
        </View>
      </View>
    </Bg>
  );
}
