import { SafeAreaView } from "react-native-safe-area-context";
import { H1, H4, Muted, P } from "../common/ui/Typography";
import { useProfileQ } from "@/modules/profile/hooks/query";
import { Loading } from "../common/loading";
import { View } from "react-native";
import { CardButton } from "./card-button";
import FAIcon from '@expo/vector-icons/FontAwesome6';
import { useRouter } from "expo-router";


export function QuickStart() {

  const { profile } = useProfileQ();
  const router = useRouter();

  if (profile === undefined) {
    return <Loading />
  }

  return (
    <SafeAreaView className="flex-1 justify-center items-center bg-neutral-100">
      <View className="p-4 flex-col gap-3">
        <H1 className="text-center">Welcome {profile.firstName}</H1>
        <H4 className="text-center">
          We are happy to see you here
        </H4>
        <P className="text-center">
          To start you'll need to create a <Muted>household</Muted>, or join an existing one
        </P>
      </View>
      <View className="flex-col gap-4 items-stretch w-full p-4">
        <CardButton
          onPress={() => router.push('/auth/household/create')}
          icon={() => <FAIcon size={36} name="house-chimney-medical"/>}
          label="Create a Household"
          description="Create a brand new Household for brand new users"
        />
        <CardButton
          onPress={() => {}}
          icon={() => <FAIcon size={36} name="house-user"/>}
          label="Join a Household"
          description="Share expenses with some friends"
        />
      </View>
    </SafeAreaView>
  );
}
