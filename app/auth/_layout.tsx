import { Loading } from "@/components/common/loading";
import { PaymentCounter } from "@/components/common/payment-counter";
import { useAuthValidationQ } from "@/modules/auth/hook/queries";
import { getApps } from "@react-native-firebase/app";
import { getMessaging } from "@react-native-firebase/messaging";
import { Stack, useRouter } from "expo-router";
import { useEffect } from "react";
import { logger } from "@/modules/common/services/logger.service";

export default function AuthLayout() {

  const { data } = useAuthValidationQ();
  const router = useRouter();

  useEffect(() => {
    if (!data) return;
    if (getApps().length === 0) {
      logger.debug({ event: '[Firebase] notification-permission-skipped', reason: 'default app is not configured' });
      return;
    }

    const messaging = getMessaging();
    void messaging.requestPermission().catch((error) => {
      logger.debug({ event: '[Firebase] notification-permission-failed', error });
    });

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
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="home" />
      </Stack>
      <PaymentCounter />
    </>
  );
}
