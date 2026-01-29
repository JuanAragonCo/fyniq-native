import { useProfileQ } from "@/modules/profile/hooks/query";
import { H3, Small } from "../common/ui/Typography";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHouseholdsQ } from "@/modules/households/hooks/queries";
import { useEffect, useRef } from "react";
import { useRouter } from "expo-router";
import { Loading } from "../common/loading";
import { Pressable, View } from "react-native";
import { Header } from "../common/header";
import { useGlobalState } from "@/modules/common/state";
import { useHouseholdSummaryQ } from "@/modules/households/hooks/queries/use-household-summary";
import { useTranslation } from "react-i18next";
import { AddPaymentSheet } from "./add-payment-sheet";
import BottomSheet from "@gorhom/bottom-sheet";
import { BigInputFns } from "../common/ui/big-input";
import { useKeyboard } from "@/modules/common/hooks/use-keyboard";
import EntypoIcon from '@expo/vector-icons/Entypo';
import { SummaryCard } from "./summary-card/summary-card";
import FAIcon from '@expo/vector-icons/FontAwesome6';
import { FixedPaymentCarousel } from "./fixed-payment-carousel";

export function HomePage() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { profile } = useProfileQ();
  const { households } = useHouseholdsQ();
  const router = useRouter();
  const { setHousehold } = useGlobalState()
  const { summary } = useHouseholdSummaryQ();
  const addPaymentRef = useRef<BottomSheet>(null);
  const bigInputRef = useRef<BigInputFns>(null);
  const { showKeyboard } = useKeyboard();

  useEffect(() => {
    if (!households?.length) return;
    setHousehold(households[0]);
  }, [households, setHousehold]);

  useEffect(() => {
    if (Array.isArray(households) && households.length === 0) {
      router.push('/auth/quick-start')
    }
  }, [households, router]);

  if (households === undefined || profile === undefined || !summary) {
    return <Loading />
  }

  const expandPaymentCard = () => {
    addPaymentRef.current?.expand();
    bigInputRef.current?.focus();
    showKeyboard('numeric')
  }

  const lastPayment = summary?.lastPayment

  return (
    <View className="flex-1">
      <View style={{ paddingTop: insets.top }}>
        <Header />
        <View className="p-4 gap-4">
          <H3>{t('dashboard.salute', { firstName: profile.firstName })}</H3>
          <SummaryCard summary={summary} />
          {lastPayment && (
            <View className="flex flex-row items-center gap-2">
              <FAIcon name="clock-rotate-left" color="white" size={12} />
              <Small>{t('dashboard.lastPayment', { name: lastPayment.name, amount: lastPayment.amount })}</Small>
            </View>
          )}
        </View>
        <FixedPaymentCarousel />
      </View>
      <Pressable onPress={expandPaymentCard} className="w-16 h-16 rounded-full bg-accent absolute bottom-40 right-2 justify-center items-center">
        <EntypoIcon color="#ffffff" size={28} name="plus" />
      </Pressable>
      <AddPaymentSheet inputRef={bigInputRef} onClose={() => addPaymentRef.current?.close()} ref={addPaymentRef} />
    </View>
  );

}
