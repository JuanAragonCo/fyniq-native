import { useAuthValidationQ } from "@/modules/auth/hook/queries";
import { Stack, useRouter } from "expo-router";
import { useEffect } from "react";

export default function UnauthLayout() {

  const { data } = useAuthValidationQ();
  const router = useRouter();

  useEffect(() => {
    if (data && typeof data === 'object') {
      router.replace('/auth/home/dashboard/main');
    }

  }, [router, data]);

  return (
    <Stack initialRouteName="login" screenOptions={{headerShown: false}}>
      <Stack.Screen name="login" />
    </Stack>
  );

}
