import { Button } from "@/components/common/ui/Button";
import { useForm } from "react-hook-form";
import { ActivityIndicator, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Text } from "@/components/common/ui/Text";
import { useCreateHouseholdM } from "@/modules/households/hooks/mutations";
import { useRouter } from "expo-router";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useReducer, useState } from "react";
import { Image } from "expo-image";
import * as ImagePicker from 'expo-image-picker';
import HousePlaceholder from '../../../assets/images/house-placeholder.png';
import { ExtraLarge, P } from "@/components/common/ui/Typography";
import { useTranslation } from "react-i18next";
import { CInput } from "@/components/common/ui/Input";
import { DaySelector } from "@/components/common/day-selector";
import { KeyboardView } from "@/modules/common/hooks/use-keyboard/view";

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
  const { t } = useTranslation('common', {keyPrefix: 'createHousehold'})
  const [days, toggleDay] = useReducer((state: number[], value : number) => {
    if (state.includes(value)) {
      return state.filter(v => v !== value);
    } else {
      return [...state, value];
    }
  }, [])

  const onSubmit = (data: HouseholdForm) => {
    const cronDays = days.join(',')
    const cron = `0 0 ${cronDays} * *`;


    createHousehold({
      name: data.name,
      image: '#ff3382',
      cron
    }).then(() => {
      router.replace('/auth/home/dashboard')
    }).catch(console.error);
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

  const handleImage = () => {
    ImagePicker.launchImageLibraryAsync().then(img => {
      setImageUri(img.assets?.[0].uri || null)

    })
  }

  return (
    <ScrollView style={{paddingTop: inset.top + 14, paddingBottom: inset.bottom + 14}} className="bg-background p-4">
      <ExtraLarge className="text-center">{t('createHousehold')}</ExtraLarge>
      <P>{t('tellUsAbout')}</P>
      <View className="pt-4">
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
    </ScrollView>
  );
}
