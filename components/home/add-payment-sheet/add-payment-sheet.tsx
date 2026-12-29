import { CategoryCarousel } from "@/components/common/category-carousel/category-carousel";
import { SheetBackdrop } from "@/components/common/sheet-backdrop";
import { BigInputFns, CBigInput } from "@/components/common/ui/big-input";
import { useListCategoryQ } from "@/modules/categories/hooks/query/list-category";
import { ICategory } from "@/modules/categories/models";
import { KeyboardView } from "@/modules/common/hooks/use-keyboard/view";
import { useAddPaymentM } from "@/modules/payments/hooks/mutations/add-payment";
import BottomSheet, { BottomSheetView } from "@gorhom/bottom-sheet";
import { zodResolver } from "@hookform/resolvers/zod";
import { forwardRef, RefObject, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Keyboard, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { z } from "zod";
import { useAddPaymentState } from "./state";
import { Button } from "@/components/common/ui/Button";
import { Text } from "@/components/common/ui/Text";
import { CategoryChip } from "@/components/common/category-chip";
import { SheetBackground } from "@/components/common/sheet-background";
import { SheetHeader } from "@/components/common/sheet-header";

const schema = z.object({
  amount: z.number().positive(),
  name: z.string()
});

interface AddPaymentSheetProps {
  onClose: () => void;
  inputRef?: RefObject<BigInputFns | null>
}

export const AddPaymentSheet = forwardRef<BottomSheet, AddPaymentSheetProps>(function AddPaymentSheet({ onClose, inputRef }, ref) {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation('common', { keyPrefix: 'paymentCard' });
  const { addPayment } = useAddPaymentM();
  const { control, handleSubmit, reset, formState: { errors }, setValue } = useForm({
    defaultValues: {
      amount: 0,
      name: ''
    },
    resolver: zodResolver(schema)
  });
  const { categories } = useListCategoryQ(null);
  const defaultPayment = useAddPaymentState(s => s.addPayment);

  useEffect(() => {
    setValue('amount', defaultPayment?.amount || 0)
    setValue('name', defaultPayment?.name || '')
  }, [defaultPayment, setValue]);

  const onSubmit = (categoryId: ICategory['id']) => (data: z.infer<typeof schema>) => {
    addPayment({
      name: data.name || undefined,
      amount: data.amount,
      categoryId: categoryId,
      paymentDate: new Date(),
      fixedPaymentId: defaultPayment?.id || undefined
    });
    reset();
    handleClose();

  }

  const handleCategoryPress = (categoryId: ICategory['id']) => handleSubmit(onSubmit(categoryId), console.log)();

  const handleCloseEvent = () => {
    Keyboard.dismiss();
  }

  const handleClose = () => {
    onClose();
    Keyboard.dismiss();

  }

  return (
    <BottomSheet onClose={handleCloseEvent} backgroundComponent={SheetBackground} index={-1} backdropComponent={SheetBackdrop} ref={ref}>
      <BottomSheetView className="bg-idk py-card">
        <SheetHeader
          title={t('registerMovement')}
          onClose={onClose}
        />
        <View className="px-card py-sm gap-sm">
          <CBigInput
            containerClassName="min-h-[56px]"
            inputClassName="py-0 text-center text-amount leading-amount font-bold text-accent"
            error={errors.amount?.message}
            placeholder="Amount"
            ref={inputRef}
            isNumber
            control={control}
            name="amount"
          />
          <CBigInput
            containerClassName="min-h-[44px]"
            inputClassName="py-0 text-title4 leading-title4"
            placeholder="Name"
            control={control}
            name="name"
          />
        </View>
        {!!defaultPayment?.category ? (
          <View className="flex-row items-center px-card">
            <View className="flex-1 justify-center items-start">
              <CategoryChip color={defaultPayment.category.color || "red"}>{defaultPayment.category.name}</CategoryChip>
            </View>
            <Button onPress={() => handleCategoryPress(defaultPayment.category!.id)}>
              <Text>Add payment</Text>
            </Button>
          </View>
        ) : (
          <CategoryCarousel onPress={handleCategoryPress} categories={categories || []} />
        )}
        <KeyboardView minHeight={insets.bottom} />
      </BottomSheetView>
    </BottomSheet>
  );
});
