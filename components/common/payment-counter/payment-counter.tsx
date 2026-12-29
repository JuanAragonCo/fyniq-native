import { scheduleOnRN } from "react-native-worklets";
import { H3, H4, P } from "../ui/Typography";
import { useGPaymentState } from "./state";
import { useEffect, useMemo, useState } from "react";
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { formatPrice } from "@/modules/common/utils/format";
import { Pressable, View } from "react-native";
import Entypo from "@expo/vector-icons/Entypo";
import { useTranslation } from "react-i18next";
import { useAppTheme } from "@/modules/common/theme/use-app-theme";
import { themeColorValue } from "@/modules/common/theme/themes";
import { appStyle } from "@/modules/common/consts/style";

const DURATION = 120;

export function PaymentCounter() {
  const payments = useGPaymentState(s => s.payments);
  const clearPayments = useGPaymentState(s => s.clear);
  const progress = useSharedValue(0);
  const [isVisible, setIsVisible] = useState(false);
  const [value, setValue] = useState(0);
  const { t } = useTranslation('common', { keyPrefix: 'paymentCounter' })
  const { colors } = useAppTheme();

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
    gap: appStyle.spacing.card,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.accentColor,
    borderWidth: 1,
    padding: appStyle.spacing.card,
    borderRadius: appStyle.radius.control,
    borderColor: colors.accentColor
  }));

  const handleOk = () => {
    clearPayments();
  }

  if (!isVisible) return null;

  return (
    <Animated.View style={style}>
      <View className="flex-1 flex-row gap-sm items-center">
        <H3 className="text-accent-foreground">{t('total')}:</H3>
        <H4 className="text-accent-foreground">{formatPrice(value)}</H4>
      </View>
      <Pressable onPress={handleOk}>
        <View>
        <Entypo color={themeColorValue(colors.accentForeground)} size={24} name="cross" />
        </View>
      </Pressable>
    </Animated.View>
  );

}
