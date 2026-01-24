import { Card } from "@/components/common/card";
import { StepBar } from "@/components/common/step-bar/step-bar";
import { ExtraLarge, P, Small } from "@/components/common/ui/Typography";
import { useGlobalState } from "@/modules/common/state";
import { formatPrice } from "@/modules/common/utils/format";
import { IHouseholdSummary } from "@/modules/households/models/household-summary.model";
import AntIcon from "@expo/vector-icons/AntDesign";
import { useEffect } from "react";
import { View } from "react-native";
import { useSharedValue, withTiming } from "react-native-reanimated";

interface SummaryCardProps {
  summary: IHouseholdSummary;
}

export function SummaryCard({ summary }: SummaryCardProps) {
  const household = useGlobalState(s => s.selectedHousehold);
  const value = useSharedValue(0);

  useEffect(() => {

    const vals = Array.from({length: 11}).map((_, i) => i * 10)

    const interval = setInterval(() => {
      const currentIndex = vals.indexOf(value.value);

      const newIndex = (currentIndex + 1) % vals.length;
      const newValue = vals[newIndex];

      value.value = withTiming(newValue);


    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <Card className="flex-col gap-4">
      <Small>{household?.name}</Small>
      <ExtraLarge className="text-success">{formatPrice(summary.totalSpent)}</ExtraLarge>
      <StepBar 
        value={value} 
        sections={[
          {
            color: '#5BB700',
            value: 40,
            label: '$40'

          },
          {
            color: '#FFA312',
            value: 80,
            label: '$80'
          }
        ]}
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
