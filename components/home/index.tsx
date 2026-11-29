import { H3, H4, Small } from "../common/ui/Typography";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHouseholdsQ } from "@/modules/households/hooks/queries";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Loading } from "../common/loading";
import { Pressable, Switch, View } from "react-native";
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
import { RecentPayments } from "./recent-payments";
import { IFixedPayment } from "@/modules/fixed-payment/models";
import { useAddPaymentState } from "./add-payment-sheet/state";
import Animated, { useAnimatedScrollHandler, useSharedValue } from "react-native-reanimated";
import { formatPrice } from "@/modules/common/utils/format";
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
  const [processedPayments, setProcessedPayments] = useState([] as string[]);

  useEffect(() => {
    const name = params['name']
    const rawAmount = params['amount']
    const amount = Number(rawAmount);

    if (name && processedPayments.includes(name)) return;
    if (!name || Number.isNaN(amount)) return;

    setTimeout(() => {
      setPrePayment(amount, name)
      addPaymentRef.current?.expand()
      setProcessedPayments(s => ([...s, name]));
    }, 400)


  }, [params, setPrePayment, setProcessedPayments, processedPayments]);

  const scrollHandler = useAnimatedScrollHandler((event) => {
    scrollProgress.value = event.contentOffset.y
  })

  const handleAddPayment = useCallback((fixedPayment: IFixedPayment | null) => {
    setNewPayment(fixedPayment);
    addPaymentRef.current?.expand();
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

  const lastPayment = summary?.lastPayment


  return (
    <View className="flex-1">
      <Header progress={scrollProgress} paddingTop={insets.top} />
      <View className="flex-1">
        <ScrollShadow progress={scrollProgress} />
        <Animated.ScrollView style={{ flex: 1 }} onScroll={scrollHandler}>
          <View className="p-4 gap-4">
            <H3>{t('dashboard.salute', { firstName: profile.user.firstName })}</H3>
            <SummaryCard onHHChange={() => hhSelectRef.current?.expand()} includeFixed={includeFixed} summary={summary} />
            {lastPayment && (
              <View className="flex flex-row items-center gap-2">
                <FAIcon name="clock-rotate-left" color="white" size={12} />
                <View className="flex-row items-center">
                  <Small className="font-bold">{t('dashboard.lastPayment')}: </Small>
                  <Small>{lastPayment.name ? lastPayment.name : t('dashboard.payment', { category: lastPayment.category.name })} - {formatPrice(lastPayment.amount)}</Small>
                </View>
              </View>
            )}
            <View className="flex-row items-center">
              <H4 className="flex-1">{t('dashboard.includeFixed')}</H4>
              <Switch value={includeFixed} onChange={() => setIncludeFixed(s => !s)} />
            </View>
          </View>
          <FixedPaymentCarousel onAddPayment={handleAddPayment} />
          <RecentPayments hhId={selectedHousehold?.id || ''} includeFixed={includeFixed} />
          <View style={{ height: insets.bottom + 100, width: '100%' }} />
        </Animated.ScrollView>
      </View>
      <Pressable onPress={() => handleAddPayment(null)} className="w-16 h-16 rounded-full bg-accent absolute bottom-40 right-2 justify-center items-center">
        <EntypoIcon color={themeColorValue(colors.accentForeground)} size={28} name="plus" />
      </Pressable>
      <AddPaymentSheet inputRef={bigInputRef} onClose={() => addPaymentRef.current?.close()} ref={addPaymentRef} />
      <HouseholdSelect ref={hhSelectRef} onClose={() => hhSelectRef.current?.close()} />
    </View>
  );

}
