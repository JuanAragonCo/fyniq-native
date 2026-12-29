import { SheetBackdrop } from "@/components/common/sheet-backdrop";
import { SheetBackground } from "@/components/common/sheet-background";
import { SheetHeader } from "@/components/common/sheet-header";
import { Button } from "@/components/common/ui/Button";
import { CColorPicker } from "@/components/common/ui/color-picker";
import { CInput } from "@/components/common/ui/Input";
import { Text } from "@/components/common/ui/Text";
import { useCreateCategoryM } from "@/modules/categories/hooks/mutation/create-category";
import BottomSheet, { BottomSheetScrollView } from "@gorhom/bottom-sheet";
import { zodResolver } from "@hookform/resolvers/zod";
import { forwardRef, useCallback, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Keyboard, ScrollView, View } from "react-native";
import { z } from "zod";
import { useSheetState } from "../state";
import { useUpdateCategory } from "@/modules/categories/hooks/mutation/update-category";
import { useDeleteCategoryM } from "@/modules/categories/hooks/mutation/delete-category";
import { KeyboardView } from "@/modules/common/hooks/use-keyboard/view";
import { useKeyboard } from "@/modules/common/hooks/use-keyboard";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const scheme = z.object({
  name: z.string().nonempty().trim(),
  color: z.string().nonempty().trim()
})

interface AddCategorySheetProps {
  onClose: () => void;
  hhId: string;
}
export const AddCategorySheet = forwardRef<BottomSheet, AddCategorySheetProps>(function AddCategorySheet({ onClose, hhId }, ref) {

  const { t } = useTranslation('common', { keyPrefix: 'profile.householdDetail' })
  const { control, handleSubmit, setValue, reset } = useForm({
    defaultValues: {
      name: '',
      color: '#ff0000'
    },
    resolver: zodResolver(scheme)
  });
  const { create } = useCreateCategoryM(hhId);
  const { update } = useUpdateCategory(hhId);
  const { deleteCategory } = useDeleteCategoryM(hhId);
  const name = useSheetState(s => s.name);
  const color = useSheetState(s => s.color);
  const id = useSheetState(s => s.id);
  const { showKeyboard } = useKeyboard();
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ScrollView>(null);

  const handleClose = () => {
    Keyboard.dismiss();
    onClose();
    reset();
  }

  useEffect(() => {
    setValue('name', name || '')
    setValue('color', color || '#ff0000')

  }, [name, color, setValue]);

  const onSubmit = (data: z.infer<typeof scheme>) => {
    (async () => {
      if (id) {
        await update({
          id,
          name: data.name,
          color: data.color
        })
      } else {
        await create({
          name: data.name,
          color: data.color
        })
      }
    })().catch(err => {
      console.log("TODO: Log error", err.message)
    })
    handleClose();
  }

  const handleDelete = () => {
    if (!id) throw new Error("Category in state is null");

    deleteCategory(id).catch((err) => {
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
        <SheetHeader title={t('category')} onClose={onClose} />
        <View className="px-card mt-card gap-card">
          <CInput onFocus={() => showKeyboard('regular')} control={control} name="name" label={t('categoryName')} />
          <CColorPicker control={control} name="color" />
        </View>
        <View className="my-card px-card gap-md">
          <Button onPress={handleSubmit(onSubmit)}>
            <Text>Create</Text>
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
