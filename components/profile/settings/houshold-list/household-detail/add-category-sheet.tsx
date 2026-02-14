import { SheetBackdrop } from "@/components/common/sheet-backdrop";
import { SheetBackground } from "@/components/common/sheet-background";
import { SheetHeader } from "@/components/common/sheet-header";
import { CInput } from "@/components/common/ui/Input";
import BottomSheet, { BottomSheetView } from "@gorhom/bottom-sheet";
import { forwardRef } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

interface AddCategorySheetProps {
  onClose: () => void;
}
export const AddCategorySheet = forwardRef<BottomSheet, AddCategorySheetProps>(function AddCategorySheet({onClose}, ref) {

  const { t } = useTranslation('common', {keyPrefix: 'profile.householdDetail'})
  const { control } = useForm({
    defaultValues: {
      name: ''
    }
  });

  return (
    <BottomSheet backdropComponent={SheetBackdrop} backgroundComponent={SheetBackground} ref={ref}>
      <BottomSheetView>
        <SheetHeader title={t('category')} onClose={onClose} />
        <View className="px-4 mt-4">
          <CInput control={control} name="name" label={t('categoryName')} />
        </View>
      </BottomSheetView>
    </BottomSheet>
  );
})
