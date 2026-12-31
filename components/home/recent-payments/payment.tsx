import { isSkippedPayment } from "@/modules/fixed-payment/utils/status";
import { useGPaymentState } from "@/components/common/payment-counter/state";
import { P } from "@/components/common/ui/Typography";
import { appStyle } from "@/modules/common/consts/style";
import { useAppTheme } from "@/modules/common/theme/use-app-theme";
import { themeColorValue } from "@/modules/common/theme/themes";
import { formatPrice } from "@/modules/common/utils/format";
import { IPayment } from "@/modules/payments/models";
import Entypo from "@expo/vector-icons/Entypo";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { View, Pressable as NativePressable } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { interpolate, interpolateColor, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { scheduleOnRN, scheduleOnUI } from "react-native-worklets";

const Pressable = Animated.createAnimatedComponent(NativePressable);

const SPACE = appStyle.spacing.sm;
const THRESHOLD = 40;
const VEL_THRESHOLD = 400;

const SELECT_DURATON = 150;

function getMin(cardH: number) {
  'worklet'
  return -1 * cardH;
}

interface PaymentProps {
  payment: IPayment;
  onDelete: () => void;
}
export function Payment({ payment, onDelete }: PaymentProps) {
  const { colors } = useAppTheme();
  const skipped = isSkippedPayment(payment);
  const { t } = useTranslation('common', { keyPrefix: 'dashboard' })
  const offset = useSharedValue(0);
  const [cardH, setCardH] = useState(0);
  const start = useSharedValue(0);
  const gState = useGPaymentState(s => s.payments[payment.id])
  const addGValue = useGPaymentState(s => s.addValue);
  const hasPayments = useGPaymentState(s => s.hasPayments);

  const delProg = useSharedValue(0);
  const selectProg = useSharedValue(0);

  useEffect(() => {
    if (typeof gState === 'number') {
      selectProg.value = withTiming(1, {duration: SELECT_DURATON});
    } else {
      selectProg.value = withTiming(0, {duration: SELECT_DURATON});
    }
  }, [gState, selectProg]);

  const handleDeletion = () => {
    scheduleOnUI(() => {
      'worklet';
      delProg.value = withTiming(1, undefined, () => {
        scheduleOnRN(onDelete)
      });
    })
  }


  const panGesture = Gesture.Pan()
    .activeOffsetX([-10, 10])
    .failOffsetY([-10, 10])
    .simultaneousWithExternalGesture(
      Gesture.Native(),
    )
    .onStart(() => {
      start.value = offset.value;
    })
    .onUpdate((event) => {
      const min = getMin(cardH);
      const max = 0;

      const off = event.translationX + start.value;

      offset.value = Math.max(Math.min(off, max), min);
    })
    .onEnd((event) => {
      const off = Math.abs(start.value - offset.value)
      const isThresholdMet = off > THRESHOLD || Math.abs(event.velocityX) > VEL_THRESHOLD

      if ((isThresholdMet && start.value === 0) || (!isThresholdMet && start.value !== 0)) {
        offset.value = withTiming(getMin(cardH));
      } else {
        offset.value = withTiming(0);
      }

    });

  const containerStyle = useAnimatedStyle(() => ({
    height: cardH === 0 ? 'auto' : interpolate(delProg.value, [0, 1], [cardH + 16, 0]),
    opacity: interpolate(delProg.value, [0, 1], [1, 0]),
  }));

  const cardStyle = useAnimatedStyle(() => ({
    position: cardH ? 'absolute' : 'relative',
    transform: [
      { translateX: offset.value },
      {scale: interpolate(selectProg.value, [0,1], [1, 0.95])}
    ],
    borderWidth: 2,
    borderColor: interpolateColor(selectProg.value, [0, 1], ['transparent', colors.accentColor])
  }));

  const buttonStyle = useAnimatedStyle(() => ({
    position: 'absolute',
    top: SPACE,
    right: SPACE,
    transform: [
      { scale: interpolate(offset.value, [0, getMin(cardH)], [0.4, 1]) },
      { translateX: interpolate(offset.value, [0, getMin(cardH)], [cardH + SPACE, 0]) },
    ],
    opacity: interpolate(offset.value, [0, getMin(cardH)], [0, 1])
  }))

  const tapGesture = Gesture.Tap().onEnd(() => {
    if (!hasPayments) return;
    scheduleOnRN(addGValue, payment.id, payment.amount)
  })

  const lpGesture = Gesture.LongPress().onStart(() => {
    scheduleOnRN(addGValue, payment.id, payment.amount)
  })

  const mainGesture = Gesture.Race(
    panGesture,
    lpGesture,
    tapGesture
  )

  return (
    <GestureDetector gesture={mainGesture}>
      <Animated.View style={containerStyle}>
        <Animated.View onLayout={e => {
          setCardH(e.nativeEvent.layout.height)
        }} style={[cardStyle, { padding: appStyle.spacing.card, borderRadius: appStyle.radius.card }]} className="flex flex-row items-center bg-whiteCard">
          <View style={{ backgroundColor: payment.category.color }} className="w-size-icon h-size-icon rounded-md mr-sm justify-center items-center">
            <FontAwesome6 name="dollar-sign" size={14} color="white" />
          </View>
          <View className="flex-1">
            {!!payment.name ? (
              <P className="font-bold">
                {payment.name}
              </P>
            ) : (
              <P className="font-bold">
                {t('payment', { category: payment.category.name })}
              </P>
            )}
            <P style={{ color: themeColorValue(colors.mutedForeground) }}>
              {payment.paymentDate.format('DD MMM YYYY')}
            </P>
          </View>
          <P className="font-bold text-foreground" style={skipped ? { color: themeColorValue(colors.mutedForeground) } : undefined}>
            {skipped ? t('skipped') : formatPrice(payment.amount)}
          </P>
        </Animated.View>
        <View style={{ height: appStyle.spacing.card }} />
        <Pressable onPress={handleDeletion} style={buttonStyle}>
          {({ pressed }) => (
            <View style={{ width: cardH - 2 * SPACE, height: cardH - 2 * SPACE, backgroundColor: pressed ? '#960000' : themeColorValue(colors.destructive), borderRadius: appStyle.radius.control }} className="justify-center items-center">
              <Entypo color="white" name="cross" size={36} />
            </View>
          )}
        </Pressable>
      </Animated.View>
    </GestureDetector>
  );
}
