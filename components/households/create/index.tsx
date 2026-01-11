import { Button } from "@/components/common/ui/Button";
import { Input } from "@/components/common/ui/Input/input";
import { Controller, useForm } from "react-hook-form";
import { ActivityIndicator, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Text } from "@/components/common/ui/Text";
import { useCreateHouseholdM } from "@/modules/households/hooks/mutations";
import { useRouter } from "expo-router";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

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

  const onSubmit = (data: HouseholdForm) => {
    createHousehold({
      name: data.name,
      image: '#ff3382'
    }).then(() => {
        router.replace('/auth/home/dashboard')
    });
  }



  return (
    <View className="flex-col gap-4 mt-4">
      <Controller
        control={control}
        name="name"
        render={({ field: { value, onChange } }) => (
          <Input placeholder="Name" value={value} onChangeText={onChange} />
        )}
      />
      <Button onPress={handleSubmit(onSubmit)}>
        {isLoading ? (
          <ActivityIndicator />
        ) : (
          <Text>Create Household</Text>
        )}
      </Button>
    </View>
  );

}

export function CreateHousehold() {
  return (
    <SafeAreaView className="flex-1 items-stretch p-4 flex-col gap-4">
      <View className="bg-[#586f7c] w-40 h-40 rounded-full self-center" />
      <Form />
    </SafeAreaView>
  );
}
