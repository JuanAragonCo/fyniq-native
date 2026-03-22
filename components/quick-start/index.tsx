import { SafeAreaView } from "react-native-safe-area-context";
import { H1, H4, Muted, P } from "../common/ui/Typography";
import { useProfileQ } from "@/modules/profile/hooks/query";
import { Loading } from "../common/loading";
import { View } from "react-native";
import { CardButton } from "./card-button";
import FAIcon from '@expo/vector-icons/FontAwesome6';
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";


export function QuickStart() {

  const { profile } = useProfileQ();
  const router = useRouter();
  const { t } = useTranslation('common', {keyPrefix: 'createHousehold'})

  if (profile === undefined) {
    return <Loading />
  }

  return (
    <SafeAreaView className="flex-1 justify-center items-center bg-background">
      <View className="p-4 flex-col gap-3">
        <H1 className="text-center">{t('createHousehold')}</H1>
        <P className="text-center">
          {t('chooseOne')}
        </P>
      </View>
      <View className="flex-col gap-4 items-stretch w-full p-4">
        <CardButton
          onPress={() => router.push('/auth/household/create')}
          icon={() => <FAIcon size={36} name="house-chimney-medical"/>}
          label={t('createNew')}
          description={t('createANewHousehold')}
        />
        <CardButton
          onPress={() => {}}
          icon={() => <FAIcon size={36} name="house-user"/>}
          label={t('joinExisting')}
          description={t('joinExistingHousehold')}
        />
      </View>
    </SafeAreaView>
  );
}
