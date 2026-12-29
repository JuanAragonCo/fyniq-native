import { SheetBackdrop } from "@/components/common/sheet-backdrop";
import { SheetBackground } from "@/components/common/sheet-background";
import { SheetHeader } from "@/components/common/sheet-header";
import { Button } from "@/components/common/ui/Button";
import { CColorPicker } from "@/components/common/ui/color-picker";
import { CInput, NInput } from "@/components/common/ui/Input";
import { Text } from "@/components/common/ui/Text";
import BottomSheet, { BottomSheetScrollView } from "@gorhom/bottom-sheet";
import { zodResolver } from "@hookform/resolvers/zod";
import { forwardRef, useCallback, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Keyboard, ScrollView, View } from "react-native";
import { z } from "zod";
import { KeyboardView } from "@/modules/common/hooks/use-keyboard/view";
import { useKeyboard } from "@/modules/common/hooks/use-keyboard";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSheetState } from "../state";
import { useCreateLimitM } from "@/modules/expending-limit/hooks/mutation";
import { useUpdateLimitM } from "@/modules/expending-limit/hooks/mutation/update";
import { useDeleteLimitM } from "@/modules/expending-limit/hooks/mutation/delete";
import { formatPrice, numberFromPrice } from "@/modules/common/utils/format";


const scheme = z.object({
  name: z.string().trim(),
  amount: z.string().regex(/^\$[\d\.]+$/),
  color: z.string().nonempty().trim()
})

interface AddLimitSheetProps {
  onClose: () => void;
  hhId: string;
}
export const AddLimitSheet = forwardRef<BottomSheet, AddLimitSheetProps>(function AddLimitSheet({ onClose, hhId }, ref) {

  const { t } = useTranslation('common', { keyPrefix: 'profile.householdDetail' })
  const { control, handleSubmit, setValue, reset, formState: {errors} } = useForm({
    defaultValues: {
      name: '',
      amount: '',
      color: '#ff0000'
    },
    resolver: zodResolver(scheme)
  });
  const { showKeyboard } = useKeyboard();
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ScrollView>(null);
  const id = useSheetState(s => s.id);
  const name = useSheetState(s => s.name);
  const color = useSheetState(s => s.color);
  const amount = useSheetState(s => s.amount);
  const { create } = useCreateLimitM();
  const { update } = useUpdateLimitM();
  const { delete: deleteLimit } = useDeleteLimitM();

  const handleClose = () => {
    Keyboard.dismiss();
    onClose();
    reset();
  }

  useEffect(() => {
    setValue('name', name || '')
    setValue('color', color || '#ff0000')
    setValue('amount', amount ? formatPrice(amount) : '')

  }, [name, color, amount, setValue]);

  const onSubmit = (data: z.infer<typeof scheme>) => {
    (async () => {
      if (id) {
        await update({
          householdId: hhId,
          id,
          name: data.name,
          amount: numberFromPrice(data.amount),
          color: data.color
        })
      } else {
        await create({
          name: data.name,
          amount: numberFromPrice(data.amount),
          color: data.color,
          householdId: hhId
        })

      }
    })().catch(err => {
      console.log("TODO: Log error", err.message)
    })
    handleClose();
  }

  const handleDelete = () => {
    if (!id) throw new Error("Invalid limit id");

    deleteLimit({ id }).catch((err) => {
      console.log("TODO: Log error", err.message)
    })
    handleClose();
  }

  const handleScroll = useCallback((height: number) => {
    scrollRef.current?.scrollTo({ y: height, animated: true });
  }, []);

  return (
    <BottomSheet topInset={insets.top} index={-1} backdropComponent={SheetBackdrop} backgroundComponent={SheetBackground} ref={ref}>
      <BottomSheetScrollView ref={scrollRef} keyboardShouldPersistTaps="handled">
        <SheetHeader title={t('addLimit')} onClose={onClose} />
        <View className="px-card mt-card gap-card">
          <CInput error={errors.name?.message} onFocus={() => showKeyboard('regular')} control={control} name="name" label={t('categoryName')} />
          <NInput error={errors.amount?.message} onFocus={() => showKeyboard('numeric')} control={control} name="amount" label={t('amount')} />
          <CColorPicker control={control} name="color" />
        </View>
        <View className="my-card px-card gap-md">
          <Button onPress={handleSubmit(onSubmit)}>
            <Text>{id ? t('update') : t('create')}</Text>
          </Button>
          {id && (
            <Button onPress={handleDelete} variant="destructive">
              <Text>{t('deleteCategory')}</Text>
            </Button>
          )}
        </View>
        <KeyboardView onShow={handleScroll} minHeight={120} />
      </BottomSheetScrollView>
    </BottomSheet>
  );
})
