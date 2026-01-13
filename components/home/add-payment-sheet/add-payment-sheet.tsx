import { CategoryCarousel } from "@/components/common/category-carousel/category-carousel";
import { SheetBackdrop } from "@/components/common/sheet-backdrop";
import { BigInputFns, CBigInput } from "@/components/common/ui/big-input";
import { H2 } from "@/components/common/ui/Typography";
import { useListCategoryQ } from "@/modules/categories/hooks/query/list-category";
import { ICategory } from "@/modules/categories/models";
import { KeyboardView } from "@/modules/common/hooks/use-keyboard/view";
import { useGlobalState } from "@/modules/common/state";
import { useAddPaymentM } from "@/modules/payments/hooks/mutations/add-payment";
import BottomSheet, { BottomSheetView } from "@gorhom/bottom-sheet";
import { zodResolver } from "@hookform/resolvers/zod";
import { forwardRef, RefObject } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Keyboard, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { z } from "zod";
import EntypoIcon from '@expo/vector-icons/Entypo';
import { Pressable } from "react-native-gesture-handler";
import dayjs from "dayjs";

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
  const selectedHousehold = useGlobalState(s => s.selectedHousehold);
  const { t } = useTranslation('common', { keyPrefix: 'paymentCard' });
  const { addPayment } = useAddPaymentM();
  const { control, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: {
      amount: 0,
      name: ''
    },
    resolver: zodResolver(schema)
  });
  const { categories } = useListCategoryQ();
  console.log({categories})

  const onSubmit = (categoryId: ICategory['id']) => (data: z.infer<typeof schema>) => {
    addPayment({
      name: data.name || t('paymentName'),
      householdId: selectedHousehold!.id,
      description: 'TODO: description',
      amount: data.amount,
      categoryId: categoryId,
      paymentDate: dayjs('2022-11-11T10:23').toDate()
    }).then(() => {
      reset();
      handleClose();
    }).catch(console.log)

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
    <BottomSheet onClose={handleCloseEvent} backgroundComponent={() => <View className="bg-card absolute w-full h-full rounded-[15px]" />} index={-1} backdropComponent={SheetBackdrop} ref={ref}>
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
        <CategoryCarousel onPress={handleCategoryPress} categories={categories || []} />
        <KeyboardView minHeight={insets.bottom} />
      </BottomSheetView>
    </BottomSheet>
  );
});
