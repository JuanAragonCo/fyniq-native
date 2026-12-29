import { Card } from "@/components/common/card";
import { StepBar } from "@/components/common/step-bar/step-bar";
import { ExtraLarge, P, Small } from "@/components/common/ui/Typography";
import { useGlobalState } from "@/modules/common/state";
import { buildSections } from "@/modules/common/utils/build-section";
import { formatPrice } from "@/modules/common/utils/format";
import { useListExpendingLimitQ } from "@/modules/expending-limit/hooks/query/list-expending-limit";
import { IHouseholdSummary } from "@/modules/households/models/household-summary.model";
import Entypo from "@expo/vector-icons/Entypo";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";
import { useSharedValue, withTiming } from "react-native-reanimated";
import { useAppTheme } from "@/modules/common/theme/use-app-theme";
import { themeColorValue } from "@/modules/common/theme/themes";
import { ContextMenu } from "@/components/common/context-menu";
import { feather } from "@/components/home/fixed-payment-carousel/card/icons-utils";
import { appStyle } from "@/modules/common/consts/style";

interface SummaryCardProps {
  summary: IHouseholdSummary;
  includeFixed: boolean;
  onIncludeFixedChange: () => void;
  onHHChange: () => void;
}

export function SummaryCard({ summary, includeFixed, onIncludeFixedChange, onHHChange }: SummaryCardProps) {
  const { colors } = useAppTheme();
  const household = useGlobalState(s => s.selectedHousehold);
  const value = useSharedValue(0);
  const { expendingLimits } = useListExpendingLimitQ(null);
  const { t } = useTranslation('common', { keyPrefix: 'dashboard' })
  const [showRemaining, setShowRemaining] = useState(false);

  const spent = includeFixed ? summary.totalSpent : summary.nonFixedSpent;
  const lastPayment = summary.lastPayment;
  const sortedLimits = useMemo(() => [...(expendingLimits || [])].sort((a, b) => a.amount - b.amount), [expendingLimits]);
  const nextLimit = sortedLimits.find(limit => limit.amount > spent);
  const remaining = nextLimit ? nextLimit.amount - spent : spent - (sortedLimits[sortedLimits.length - 1]?.amount || 0);
  const amountLabel = showRemaining
    ? (nextLimit ? t('remainingToLimit') : t('overspent'))
    : t('totalSpent');
  const amount = showRemaining ? remaining : spent;
  const optionItems = useMemo(() => ([
    {
      id: 'include-fixed',
      label: includeFixed ? t('includeFixedOn') : t('includeFixedOff'),
      icon: feather('repeat'),
      onPress: onIncludeFixedChange
    },
    {
      id: 'remaining-to-limit',
      label: showRemaining ? t('showRemainingToLimit') : t('showTotalSpent'),
      icon: feather('target'),
      onPress: () => setShowRemaining(value => !value)
    }
  ]), [includeFixed, onIncludeFixedChange, showRemaining, t]);

  const [sections, min, max] = useMemo(() => buildSections([...sortedLimits], spent), [spent, sortedLimits])

  const todayTotal = useMemo(() => {
    return summary.todayPayments.reduce((count, payment) => count + payment.amount, 0);
  }, [summary]);

  useEffect(() => {
    value.value = withTiming(spent)
  }, [spent, value]);


  return (
    <Card className="flex-col gap-md bg-whiteCard">
      <View className="flex-row items-center justify-between">
        <Pressable onPress={onHHChange}>
          <View className="flex-row items-center gap-xs">
            <P className="font-medium">{household?.name}</P>
            <Entypo name="chevron-down" color={themeColorValue(colors.foreground)} size={16} />
          </View>
        </Pressable>
        <View className="items-end">
          <Small style={{ color: themeColorValue(colors.mutedForeground) }}>{t('today')}</Small>
          <P className="font-semibold">{formatPrice(todayTotal)}</P>
        </View>
      </View>
      <View className="gap-xs">
        <View className="flex-row items-center justify-between">
          <Small style={{ color: themeColorValue(colors.mutedForeground) }}>{amountLabel}</Small>
          <ContextMenu
            items={optionItems}
            menuWidth={240}
            renderButton={({ show }) => (
              <Pressable accessibilityRole="button" accessibilityLabel={t('summaryOptions')} onPress={show} className="p-xs">
                <FontAwesome6 name="sliders" size={16} color={themeColorValue(colors.mutedForeground)} />
              </Pressable>
            )}
          />
        </View>
        <ExtraLarge className="text-foreground">{formatPrice(amount)}</ExtraLarge>
      </View>
      <StepBar
        value={value}
        min={min}
        max={max}
        sections={sections}
      />
      {lastPayment && (
        <>
          <View style={{ height: appStyle.size.hairline, backgroundColor: themeColorValue(colors.divider) }} />
          <View className="flex-row items-center gap-md pt-xs">
            <View
              className="h-size-control w-size-control items-center justify-center rounded-xl"
              style={{ backgroundColor: themeColorValue(colors.secondary) }}
            >
              <FontAwesome6 name="clock-rotate-left" size={16} color={themeColorValue(colors.accent)} />
            </View>
            <View className="flex-1 gap-xxs">
              <Small style={{ color: themeColorValue(colors.mutedForeground) }}>{t('lastPayment')}</Small>
              <P numberOfLines={1} className="font-semibold">
                {lastPayment.name || t('payment', { category: lastPayment.category.name })}
              </P>
              <Small style={{ color: themeColorValue(colors.mutedForeground) }}>
                {lastPayment.paymentDate.format('DD MMM YYYY')}
              </Small>
            </View>
            <P className="font-bold">{formatPrice(lastPayment.amount)}</P>
          </View>
        </>
      )}
    </Card>
  );
}
