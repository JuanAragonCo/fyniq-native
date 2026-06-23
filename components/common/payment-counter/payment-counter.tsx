import { scheduleOnRN } from "react-native-worklets";
import { H3, H4, P } from "../ui/Typography";
import { useGPaymentState } from "./state";
import { useEffect, useMemo, useState } from "react";
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { formatPrice } from "@/modules/common/utils/format";
import { Pressable, View } from "react-native";
import Entypo from "@expo/vector-icons/Entypo";
import { useTranslation } from "react-i18next";
import { twMerge } from "tailwind-merge";
import { ACCENT_LIGHT_COLOR, BG_DARK } from "@/modules/common/consts/colors";

const DURATION = 120;

export function PaymentCounter() {
  const payments = useGPaymentState(s => s.payments);
  const clearPayments = useGPaymentState(s => s.clear);
  const progress = useSharedValue(0);
  const [isVisible, setIsVisible] = useState(false);
  const [value, setValue] = useState(0);
  const { t } = useTranslation('common', { keyPrefix: 'paymentCounter' })

  const total = useMemo(() => {
    return Object.values(payments).reduce((acc: number, value) => {
      const newValue = value || 0;
      return acc + newValue
    }, 0)
  }, [payments]);

  useEffect(() => {

    if (total > 0) {
      setValue(total)
    }

  }, [total]);

  useEffect(() => {
    if (total === 0) {
      progress.value = withTiming(0, { duration: DURATION }, () => {
        scheduleOnRN(setIsVisible, false)
      });
    } else {
      setIsVisible(true);
      progress.value = withTiming(1, { duration: DURATION });
    }

  }, [total, progress]);

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateY: interpolate(progress.value, [0, 1], [18, 0]) },
      { translateX: '-50%' }
    ],
    opacity: interpolate(progress.value, [0, 1], [0, 1]),
    position: 'absolute',
    left: '50%',
    width: '90%',
    bottom: 130,
    display: 'flex',
    gap: 16,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: ACCENT_LIGHT_COLOR,
    borderWidth: 1,
    padding: 16,
    borderRadius: 16,
    borderColor: '#628aff'
  }));

  const handleOk = () => {
    clearPayments();
  }

  if (!isVisible) return null;

  return (
    <Animated.View style={style}>
      <View className="flex-1 flex-row gap-2 items-center">
        <H3>{t('total')}:</H3>
        <H4 className="text-[#e5e5e5]">{formatPrice(value)}</H4>
      </View>
      <Pressable onPress={handleOk}>
        <View>
          <Entypo color={'white'} size={24} name="cross" />
        </View>
      </Pressable>
    </Animated.View>
  );

}
