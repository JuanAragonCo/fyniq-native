import { P } from "@/components/common/ui/Typography";
import { DANGER } from "@/modules/common/consts/colors";
import { formatPrice } from "@/modules/common/utils/format";
import { IPayment } from "@/modules/payments/models";
import Entypo from "@expo/vector-icons/Entypo";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View, Pressable as NativePressable } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { scheduleOnRN, scheduleOnUI } from "react-native-worklets";

const Pressable = Animated.createAnimatedComponent(NativePressable);

const SPACE = 8;
const THRESHOLD = 40;
const VEL_THRESHOLD = 400;

function getMin(cardH: number) {
  'worklet'
  return -1 * cardH;
}

interface PaymentProps {
  payment: IPayment;
  onDelete: () => void;
}
export function Payment({ payment, onDelete }: PaymentProps) {
  const { t } = useTranslation('common', { keyPrefix: 'dashboard' })
  const offset = useSharedValue(0);
  const [cardH, setCardH] = useState(0);
  const start = useSharedValue(0);

  const delProg = useSharedValue(0);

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
    .simultaneousWithExternalGesture(Gesture.Native())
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
      { translateX: offset.value }
    ]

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

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View style={containerStyle}>
        <Animated.View onLayout={e => {
          setCardH(e.nativeEvent.layout.height)
        }} style={cardStyle} className="flex flex-row items-center bg-[#ffffff18] p-4 rounded-3xl">
          <View style={{backgroundColor: payment.category.color}} className="w-[24] h-[24] rounded-md mr-2 justify-center items-center">
            <FontAwesome6 name="dollar-sign" size={14} color="white"/>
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
            <P className="text-gray-400">
              {payment.paymentDate.format('DD MMM YYYY')}
            </P>
          </View>
          <P className="font-bold text-success">
            {formatPrice(payment.amount)}
          </P>
        </Animated.View>
        <View style={{height: 16 }}/>
        <Pressable onPress={handleDeletion} style={buttonStyle}>
          {({ pressed }) => (
            <View style={{ width: cardH - 2 * SPACE, height: cardH - 2 * SPACE, backgroundColor: pressed ? '#960000' : DANGER, borderRadius: 16 }} className="justify-center items-center">
              <Entypo color="white" name="cross" size={36} />
            </View>
          )}
        </Pressable>
      </Animated.View>
    </GestureDetector>
  );
}
