import { useProfileQ } from "@/modules/profile/hooks/query";
import { H1, P } from "../common/ui/Typography";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "../common/ui/Button";
import { Text } from "../common/ui/Text";
import { authService } from "@/modules/auth/service";
import { useQueryClient } from "@tanstack/react-query";
import { AUTH_Q_KEY } from "@/modules/auth/const";
import { useHouseholdsQ } from "@/modules/households/hooks/queries";
import { useEffect } from "react";
import { useRouter } from "expo-router";
import { Loading } from "../common/loading";

export function HomePage() {
  const { profile } = useProfileQ();
  const queryClient = useQueryClient();
  const { households } = useHouseholdsQ();
  const router = useRouter();

  const handleLogOut = () => {
    authService.logOut({
      cleanState: () => {
        queryClient.setQueryData(AUTH_Q_KEY, null)
      }
    })  
  }

  useEffect(() => {
    if (Array.isArray(households) && households.length === 0) {
      router.push('/auth/quick-start')
    }
  }, [households, router]);

  if (households === undefined) {
    return <Loading/>
  }

  return (
    <SafeAreaView className="p-4">
      <H1 className="text-center">Households home</H1>
      <P>{JSON.stringify(profile)}</P>
      <P>{JSON.stringify(households || {})}</P>
      <Button onPress={handleLogOut}>
        <Text>log out</Text>
      </Button>
    </SafeAreaView>
  );

}
