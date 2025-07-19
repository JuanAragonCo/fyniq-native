import { useProfileQ } from "@/modules/profile/hooks/query";
import { Stack, useRouter } from "expo-router";
import { useEffect } from "react";

export default function UnauthLayout() {

  const { profile, isLoading } = useProfileQ();
  const router = useRouter();

  useEffect(() => {
    if (isLoading || !profile) return;

    router.replace('/auth/home');
  }, [profile, isLoading, router]);

  return (
    <Stack initialRouteName="login" screenOptions={{headerShown: false}}>
      <Stack.Screen name="login" />
    </Stack>
  );

}
