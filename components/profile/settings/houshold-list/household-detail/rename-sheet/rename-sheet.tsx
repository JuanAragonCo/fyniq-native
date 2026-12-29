import { SheetBackdrop } from "@/components/common/sheet-backdrop";
import { SheetBackground } from "@/components/common/sheet-background";
import { SheetHeader } from "@/components/common/sheet-header";
import { Button } from "@/components/common/ui/Button";
import { CInput } from "@/components/common/ui/Input";
import { Text } from "@/components/common/ui/Text";
import BottomSheet, { BottomSheetView } from "@gorhom/bottom-sheet";
import { zodResolver } from "@hookform/resolvers/zod";
import { forwardRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { z } from "zod";
import { useSheetState } from "../state";
import { KeyboardView } from "@/modules/common/hooks/use-keyboard/view";
import { useModifyHouseholdM } from "@/modules/households/hooks/mutations/modify";

const schema = z.object({
  name: z.string().nonempty()
})

interface RenameSheetProps {
  onClose: () => void;
}
export const RenameSheet = forwardRef<BottomSheet, RenameSheetProps>(function RenameSheet({ onClose }, ref) {

  const { t } = useTranslation('common', { keyPrefix: 'profile.householdDetail' })
  const { control, handleSubmit, setValue } = useForm({
    defaultValues: {
      name: ''
    },
    resolver: zodResolver(schema)
  })
  const name = useSheetState(s => s.name);
  const id = useSheetState(s => s.id);
  const { modify } = useModifyHouseholdM();

  useEffect(() => {
    setValue('name', name ? name : '')
  }, [name, setValue]);

  const onSubmit = (data: z.infer<typeof schema>) => {
    if (!id) throw new Error('Invalid id in rename sheet');

    modify({
      id,
      name: data.name
    }).catch(console.error);
    onClose();
  }

  return (
    <BottomSheet ref={ref} index={-1} backgroundComponent={SheetBackground} backdropComponent={SheetBackdrop}>
      <BottomSheetView className="flex flex-col gap-card">
        <SheetHeader onClose={onClose} title={t('rename')} />
        <CInput control={control} name="name" label={t('name')} />
        <Button onPress={handleSubmit(onSubmit)}>
          <Text>{t('rename')}</Text>
        </Button>
        <KeyboardView minHeight={120} />
      </BottomSheetView>
    </BottomSheet>
  );

})
