import { useProfileQ } from "@/modules/profile/hooks/query";
import { Stack, useRouter } from "expo-router";
import { useEffect } from "react";

export default function AuthLayout() {

  const { profile, isLoading } = useProfileQ();
  const router = useRouter();

  useEffect(() => {

    console.log({profile, isLoading})
    if (isLoading || !!profile) return;

    router.replace('/unauth/login');
  }, [profile, router, isLoading]);

  return (
  <Stack initialRouteName="home" screenOptions={{headerShown: false}}>
      <Stack.Screen name="home" />
    </Stack>
  );
}
