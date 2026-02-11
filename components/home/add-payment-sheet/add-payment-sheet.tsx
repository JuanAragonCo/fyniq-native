import { CategoryCarousel } from "@/components/common/category-carousel/category-carousel";
import { SheetBackdrop } from "@/components/common/sheet-backdrop";
import { BigInputFns, CBigInput } from "@/components/common/ui/big-input";
import { H2 } from "@/components/common/ui/Typography";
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
import EntypoIcon from '@expo/vector-icons/Entypo';
import { Pressable } from "react-native-gesture-handler";
import { useAddPaymentState } from "./state";
import { Button } from "@/components/common/ui/Button";
import { Text } from "@/components/common/ui/Text";
import { CategoryChip } from "@/components/common/category-chip";
import { SheetBackground } from "@/components/common/sheet-background";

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
  const { categories } = useListCategoryQ();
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
      <BottomSheetView className="bg-idk py-4">
        <View className="flex-row items-center justify-between px-4">
          <Pressable onPress={handleClose}>
            <View className="w-[50] h-[50] rounded-full justify-center items-center bg-[#1a1918]">
              <EntypoIcon color="white" name="cross" size={26} />
            </View>
          </Pressable>
          <H2 className="text-card-foreground text-center">{t('registerMovement')}</H2>
          <View className="w-[50]" />
        </View>
        <View className="p-4">
          <CBigInput error={errors.amount?.message} placeholder="Amount" ref={inputRef} isNumber control={control} name="amount" />
          <CBigInput placeholder="Name" control={control} name="name" />
        </View>
        {!!defaultPayment ? (
          <View className="flex-row items-center px-4">
            <View className="flex-1 justify-center items-start">
              <CategoryChip color={defaultPayment.category.color || "red"}>{defaultPayment.category.name}</CategoryChip>
            </View>
            <Button onPress={() => handleCategoryPress(defaultPayment.category.id)}>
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
