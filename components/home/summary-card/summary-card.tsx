import { Card } from "@/components/common/card";
import { StepBar } from "@/components/common/step-bar/step-bar";
import { ExtraLarge, P } from "@/components/common/ui/Typography";
import { useGlobalState } from "@/modules/common/state";
import { buildSections } from "@/modules/common/utils/build-section";
import { formatPrice } from "@/modules/common/utils/format";
import { useListExpendingLimitQ } from "@/modules/expending-limit/hooks/query/list-expending-limit";
import { IHouseholdSummary } from "@/modules/households/models/household-summary.model";
import AntIcon from "@expo/vector-icons/AntDesign";
import Entypo from "@expo/vector-icons/Entypo";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";
import { useSharedValue, withTiming } from "react-native-reanimated";
import { useAppTheme } from "@/modules/common/theme/use-app-theme";
import { themeColorValue } from "@/modules/common/theme/themes";

interface SummaryCardProps {
  summary: IHouseholdSummary;
  includeFixed: boolean;
  onHHChange: () => void;
}

export function SummaryCard({ summary, includeFixed, onHHChange }: SummaryCardProps) {
  const { colors } = useAppTheme();
  const household = useGlobalState(s => s.selectedHousehold);
  const value = useSharedValue(0);
  const { expendingLimits } = useListExpendingLimitQ(null);
  const { t } = useTranslation('common', { keyPrefix: 'dashboard' })

  const spent = includeFixed ? summary.totalSpent : summary.nonFixedSpent;

  const [sections, min, max] = useMemo(() => buildSections(expendingLimits || [], spent), [spent, expendingLimits])

  const todayTotal = useMemo(() => {
    return summary.todayPayments.reduce((count, payment) => count + payment.amount, 0);
  }, [summary]);

  useEffect(() => {
    value.value = withTiming(spent)
  }, [spent, value]);


  return (
    <Card className="flex-col gap-4 bg-whiteCard">
      <View className="flex-row items-center justify-between">
        <Pressable onPress={onHHChange}>
          <View className="flex-row items-center gap-1">
            <P className="font-[500]">{household?.name}</P>
            <Entypo name="chevron-down" color={themeColorValue(colors.foreground)} size={16} />
          </View>
        </Pressable>
        <P style={{ color: themeColorValue(colors.mutedForeground), marginBottom: 8 }}>{t('today')} {formatPrice(todayTotal)}</P>
      </View>
      <ExtraLarge className="text-foreground">{formatPrice(spent)}</ExtraLarge>
      <StepBar
        value={value}
        min={min}
        max={max}
        sections={sections}
      />
      <View className="flex-row items-center gap-2">
        <AntIcon size={18} name="exclamation-circle" color="#5BB700" />
        <View>
          <P className="font-bold">Estás dentro del rango intermedio</P>
          <P>Te quedan $200 antes de alcanzar el siguiente tope.</P>
        </View>
      </View>
    </Card>
  );
}
