import { useWalletReview, WalletReview } from "./wallet-review";
import { H3 } from "../common/ui/Typography";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHouseholdsQ } from "@/modules/households/hooks/queries";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Loading } from "../common/loading";
import { Pressable, View } from "react-native";
import { getHeaderHeight, Header } from "../common/header";
import { useGlobalState } from "@/modules/common/state";
import { useHouseholdSummaryQ } from "@/modules/households/hooks/queries/use-household-summary";
import { useTranslation } from "react-i18next";
import { AddPaymentSheet } from "./add-payment-sheet";
import BottomSheet from "@gorhom/bottom-sheet";
import { BigInputFns } from "../common/ui/big-input";
import { useKeyboard } from "@/modules/common/hooks/use-keyboard";
import EntypoIcon from '@expo/vector-icons/Entypo';
import { SummaryCard } from "./summary-card/summary-card";
import { FixedPaymentCarousel } from "./fixed-payment-carousel";
import { RecentPayments } from "./recent-payments";
import { IFixedPayment } from "@/modules/fixed-payment/models";
import { useAddPaymentState } from "./add-payment-sheet/state";
import Animated, { useAnimatedScrollHandler, useSharedValue } from "react-native-reanimated";
import { HouseholdSelect } from "./household-select/household-select";
import { useExpProfileQ } from "@/modules/profile/hooks/query/experience-profile";
import { ScrollShadow } from "../common/scroll-shadow";
import { useAppTheme } from "@/modules/common/theme/use-app-theme";
import { themeColorValue } from "@/modules/common/theme/themes";

export function HomePage() {
  const { colors } = useAppTheme();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { profileExp: profile } = useExpProfileQ();
  const { households } = useHouseholdsQ();
  const router = useRouter();
  const { setHousehold, selectedHousehold } = useGlobalState()
  const { summary } = useHouseholdSummaryQ();
  const addPaymentRef = useRef<BottomSheet>(null);
  const hhSelectRef = useRef<BottomSheet>(null);
  const bigInputRef = useRef<BigInputFns>(null);
  const { showKeyboard } = useKeyboard();
  const [includeFixed, setIncludeFixed] = useState(true);
  const setNewPayment = useAddPaymentState(s => s.setPayment);
  const setPrePayment = useAddPaymentState(s => s.setPrePayment);
  const scrollProgress = useSharedValue(0);
  const params = useLocalSearchParams<{ amount?: string, name?: string }>();
  const [sheet, setSheet] = useState<'payment' | 'household'>();
  const ready = !!summary && !!households?.some(h => h.id === selectedHousehold?.id);
  const review = useWalletReview(profile?.user.id, ready && !sheet && !params.amount);

  useEffect(() => {
    if (!review.draft) return;
    setPrePayment(Number(review.draft.amount), review.draft.merchant);
    setSheet('payment');
    addPaymentRef.current?.expand();
  }, [review.draft, setPrePayment]);

  // Continue accepting existing universal links independently of Wallet captures.
  useEffect(() => {
    if (!ready || sheet || !params.amount) return;
    const amount = Number(params.amount);
    router.setParams({ amount: undefined, name: undefined });
    if (!params.name || !Number.isFinite(amount) || amount <= 0) return;
    setPrePayment(amount, params.name);
    setSheet('payment');
    addPaymentRef.current?.expand();
  }, [ready, sheet, params.amount, params.name, router, setPrePayment]);

  const scrollHandler = useAnimatedScrollHandler((event) => {
    scrollProgress.value = event.contentOffset.y
  })

  const handleAddPayment = useCallback((fixedPayment: IFixedPayment | null) => {
    setNewPayment(fixedPayment);
    setSheet('payment');
    addPaymentRef.current?.expand();
    bigInputRef.current?.focus();
    showKeyboard('numeric')
  }, [setNewPayment, showKeyboard]);

  useEffect(() => {
    if (!households?.length) return;

    const foundHousehold = selectedHousehold ? households.find(hh => hh.id === selectedHousehold.id) : null
    if (foundHousehold) return;

    setHousehold(households[0]);
  }, [households, setHousehold, selectedHousehold]);

  useEffect(() => {
    if (Array.isArray(households) && households.length === 0) {
      router.replace('/auth/quick-start')
    }
  }, [households, router]);


  if (households === undefined || profile === undefined || !summary) {
    return <Loading />
  }

  return (
    <View className="flex-1">
      <Header progress={scrollProgress} paddingTop={insets.top} />
      <View className="flex-1">
        <ScrollShadow progress={scrollProgress} />
        <Animated.ScrollView contentContainerStyle={{ paddingTop: getHeaderHeight(insets.top) }} style={{ flex: 1 }} onScroll={scrollHandler}>
          <View className="p-card gap-card">
            <H3>{t('dashboard.salute', { firstName: profile.user.firstName })}</H3>
            <SummaryCard onHHChange={() => { setSheet('household'); hhSelectRef.current?.expand(); }} includeFixed={includeFixed} onIncludeFixedChange={() => setIncludeFixed(s => !s)} summary={summary} />
          </View>
          <FixedPaymentCarousel todayPayments={summary.todayPayments} onAddPayment={handleAddPayment} />
          <RecentPayments hhId={selectedHousehold?.id || ''} includeFixed={includeFixed} />
          <View style={{ height: insets.bottom + 100, width: '100%' }} />
        </Animated.ScrollView>
      </View>
      <Pressable onPress={() => handleAddPayment(null)} className="w-size-fab h-size-fab rounded-full bg-accent absolute bottom-40 right-2 justify-center items-center">
        <EntypoIcon color={themeColorValue(colors.accentForeground)} size={28} name="plus" />
      </Pressable>
      {review.prompt && selectedHousehold && <WalletReview {...review.prompt} household={selectedHousehold.name} />}
      <AddPaymentSheet walletExpense={review.draft} onSaved={review.onSaved}
        onDismiss={() => { review.onClose(); setSheet(undefined); }} inputRef={bigInputRef} onClose={() => addPaymentRef.current?.close()} ref={addPaymentRef} />
      <HouseholdSelect onDismiss={() => setSheet(undefined)} ref={hhSelectRef} onClose={() => hhSelectRef.current?.close()} />
    </View>
  );

}
