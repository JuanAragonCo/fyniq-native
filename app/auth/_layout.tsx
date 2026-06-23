import { Loading } from "@/components/common/loading";
import { PaymentCounter } from "@/components/common/payment-counter";
import { useAuthValidationQ } from "@/modules/auth/hook/queries";
import { getMessaging } from "@react-native-firebase/messaging";
import { Stack, useRouter } from "expo-router";
import { useEffect } from "react";

export default function AuthLayout() {

  const { data } = useAuthValidationQ();
  const router = useRouter();

  useEffect(() => {
    if (!data) return;

    const messaging = getMessaging();
    messaging.requestPermission();

  }, [data]);

  useEffect(() => {
    if (data === null) {
      router.replace('/unauth/login');
    }
  }, [data, router]);

  if (data === undefined) {
    return (
      <Loading />
    );
  }

  return (
    <>
      <Stack initialRouteName="home" screenOptions={{ headerShown: false }}>
        <Stack.Screen name="home" />
      </Stack>
      <PaymentCounter />
    </>
  );
}
