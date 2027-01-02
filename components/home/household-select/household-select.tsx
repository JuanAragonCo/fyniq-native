import { CommonSheet } from "@/components/common/common-sheet";
import { SheetHeader } from "@/components/common/sheet-header";
import { Button } from "@/components/common/ui/Button";
import { Text } from "@/components/common/ui/Text";
import { KeyboardView } from "@/modules/common/hooks/use-keyboard/view";
import { useGlobalState } from "@/modules/common/state";
import { useHouseholdsQ } from "@/modules/households/hooks/queries";
import { IHousehold } from "@/modules/households/models";
import BottomSheet, { BottomSheetScrollView } from "@gorhom/bottom-sheet";
import { forwardRef } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

interface HouseholdSelectProps {
  onDismiss?: () => void;
  onClose: () => void;
}

export const HouseholdSelect = forwardRef<BottomSheet, HouseholdSelectProps>(function HouseholdSelect({ onClose, onDismiss }, ref) {
  const { t } = useTranslation('common', { keyPrefix: 'dashboard' })
  const { households } = useHouseholdsQ();
  const setHousehold = useGlobalState(s => s.setHousehold);

  const handleChange = (household: IHousehold) => () => {
    setHousehold(household);
    onClose();
  }


  return (
    <CommonSheet ref={ref} onDismiss={onDismiss}>
      <BottomSheetScrollView>
        <SheetHeader onClose={onClose} title={t('selectHousehold')} />
        <View className="p-card gap-sm">
          {households?.map(household => (
            <Button variant="secondary" onPress={handleChange(household)} key={household.id}>
              <Text>{household.name}</Text>
            </Button>
          ))}
        </View>
        <KeyboardView minHeight={150}/>
      </BottomSheetScrollView>
    </CommonSheet>
  );
});
