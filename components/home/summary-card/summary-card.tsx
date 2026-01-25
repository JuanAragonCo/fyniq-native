import { Card } from "@/components/common/card";
import { StepBar } from "@/components/common/step-bar/step-bar";
import { ExtraLarge, P, Small } from "@/components/common/ui/Typography";
import { useGlobalState } from "@/modules/common/state";
import { buildSections } from "@/modules/common/utils/build-section";
import { formatPrice } from "@/modules/common/utils/format";
import { useListExpendingLimitQ } from "@/modules/expending-limit/hooks/query/list-expending-limit";
import { IHouseholdSummary } from "@/modules/households/models/household-summary.model";
import AntIcon from "@expo/vector-icons/AntDesign";
import { useEffect, useMemo } from "react";
import { View } from "react-native";
import { useSharedValue, withTiming } from "react-native-reanimated";

interface SummaryCardProps {
  summary: IHouseholdSummary;
}

export function SummaryCard({ summary }: SummaryCardProps) {
  const household = useGlobalState(s => s.selectedHousehold);
  const value = useSharedValue(0);
  const { expendingLimits } = useListExpendingLimitQ();

  const [sections, min, max] = useMemo(() => buildSections(expendingLimits || [], summary.totalSpent), [summary.totalSpent, expendingLimits])

  useEffect(() => {

    value.value = withTiming(summary.totalSpent)

  }, [summary.totalSpent]);


  return (
    <Card className="flex-col gap-4">
      <Small>{household?.name}</Small>
      <ExtraLarge className="text-success">{formatPrice(summary.totalSpent)}</ExtraLarge>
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
