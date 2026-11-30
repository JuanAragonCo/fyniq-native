import { Button } from "@/components/common/ui/Button";
import { useForm } from "react-hook-form";
import { ActivityIndicator, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Text } from "@/components/common/ui/Text";
import { useCreateHouseholdM } from "@/modules/households/hooks/mutations";
import { useLocalSearchParams, useRouter } from "expo-router";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useReducer, useState } from "react";
import { Image } from "expo-image";
import * as ImagePicker from 'expo-image-picker';
import HousePlaceholder from '../../../assets/images/house-placeholder.png';
import { P } from "@/components/common/ui/Typography";
import { useTranslation } from "react-i18next";
import { CInput } from "@/components/common/ui/Input";
import { DaySelector } from "@/components/common/day-selector";
import { KeyboardView } from "@/modules/common/hooks/use-keyboard/view";
import { Bg } from "@/components/common/bg";
import { getHeaderHeight, Header } from "@/components/common/header";
import { BackHeader } from "@/components/common/back-layout/header";
import Animated, { useAnimatedScrollHandler, useSharedValue } from "react-native-reanimated";
import { notificationService } from "@/modules/common/services/notification.service";
import { buildCron } from "@/modules/common/utils/cron/build-cron";

interface HouseholdForm {
  name: string;
}

const scheme = z.object({
  name: z.string().nonempty()
})

function Form() {
  const { control, handleSubmit } = useForm<HouseholdForm>({
    defaultValues: {
      name: ""
    },
    resolver: zodResolver(scheme)
  });
  const { create: createHousehold, isLoading } = useCreateHouseholdM();
  const router = useRouter();
  const { t } = useTranslation('common', { keyPrefix: 'createHousehold' })
  const [days, toggleDay] = useReducer((state: number[], value: number) => {
    if (state.includes(value)) {
      return state.filter(v => v !== value);
    } else {
      return [...state, value];
    }
  }, []);
  const params = useLocalSearchParams<{quickstart?: string}>();


  const onSubmit = (data: HouseholdForm) => {
    if (!days.length) return;

    const cron = buildCron(days, 0, 0);

    createHousehold({
      name: data.name,
      image: '#ff3382',
      cron,
    }).then(() => {
      if (params['quickstart'] === "true") {
        router.replace('/auth/home/dashboard/main')
      } else {
        router.back()
      }
      notificationService.success({ text1: t('householdCreated'), text2: t('householdCreatedDescription') })
    }).catch(err => {
      notificationService.error({ text1: t('errorCreating'), text2: err.message })
    });
  }



  return (
    <View className="flex-col gap-4 mt-4">
      <CInput
        label={t('name')}
        control={control}
        name="name"
        placeholder={t('lattesHousehold')}
      />
      <View>
        <P>{t('resetDays')}</P>
        <P className="text-muted-foreground">{t('pleaseSelect')}</P>
        <DaySelector value={days} onChange={toggleDay} />
      </View>
      <Button className="mt-2" onPress={handleSubmit(onSubmit)}>
        {isLoading ? (
          <ActivityIndicator />
        ) : (
          <Text>{t('createHousehold')}</Text>
        )}
      </Button>
    </View>
  );

}

export function CreateHousehold() {

  const [imageUri, setImageUri] = useState<string | null>(null);
  const { t } = useTranslation('common', { keyPrefix: 'createHousehold' });
  const inset = useSafeAreaInsets();

  const offsetY = useSharedValue(0);
  const scrollHandler = useAnimatedScrollHandler(event => {
    offsetY.value = event.contentOffset.y;
  });

  const handleImage = () => {
    ImagePicker.launchImageLibraryAsync().then(img => {
      setImageUri(img.assets?.[0].uri || null)

    })
  }

  return (
    <Bg>
      <Header
        paddingTop={inset.top}
        progress={offsetY}
        subComponent={() => <BackHeader title={t('createHousehold')} />}
      />
      <Animated.ScrollView contentContainerStyle={{ paddingTop: getHeaderHeight(inset.top, true) }} onScroll={scrollHandler}>
        <P className="p-4">{t('tellUsAbout')}</P>
        <View className="p-4">
          <View className="flex-row gap-4">
            <Pressable onPress={handleImage}>
              <Image
                style={{ width: 100, height: 100, borderRadius: '50%' }}
                source={imageUri}
                placeholder={HousePlaceholder}
                contentFit="cover"
              />
            </Pressable>
            <View className="justify-center items-center">
              <P className="text-muted-foreground">{t('selectPicture')}</P>
              <P className="text-muted-foreground">{t('uploadAPicture')}</P>
            </View>
          </View>
          <Form />
        </View>
        <KeyboardView />
      </Animated.ScrollView>
    </Bg>
  );
}
