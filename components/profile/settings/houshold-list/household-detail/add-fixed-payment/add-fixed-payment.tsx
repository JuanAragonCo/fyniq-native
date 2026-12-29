import { CategoryChip } from "@/components/common/category-chip";
import { CommonSheet } from "@/components/common/common-sheet";
import { DaySelector } from "@/components/common/day-selector";
import { RadioItem } from "@/components/common/radio-item";
import { SheetHeader } from "@/components/common/sheet-header";
import { Button } from "@/components/common/ui/Button";
import { CInput, NInput } from "@/components/common/ui/Input";
import { Text } from "@/components/common/ui/Text";
import { P, Small } from "@/components/common/ui/Typography";
import { useListCategoryQ } from "@/modules/categories/hooks/query/list-category";
import { ICategory } from "@/modules/categories/models";
import { KeyboardView } from "@/modules/common/hooks/use-keyboard/view";
import { formatPrice, numberFromPrice } from "@/modules/common/utils/format";
import { useFPaymentM } from "@/modules/fixed-payment/hooks/mutation";
import BottomSheet, { BottomSheetScrollView } from "@gorhom/bottom-sheet";
import { zodResolver } from "@hookform/resolvers/zod";
import { forwardRef, useEffect, useReducer, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { z } from "zod";
import { useSheetState } from "../state";
import { useUpdateFPM } from "@/modules/fixed-payment/hooks/mutation/update";
import { cronDays } from "@/modules/common/utils/cron/cron-format";
import { useDeleteFPM } from "@/modules/fixed-payment/hooks/mutation/delete";
import { buildCron } from "@/modules/common/utils/cron/build-cron";

function compareCategories(pCategory: ICategory, nCategory: ICategory) {
  return pCategory.id === nCategory.id;
}

const schema = z.object({
  name: z.string().nonempty(),
  amount: z.string().regex(/\d+/),
  url: z.string().url().or(z.literal('')),
  reference: z.string()
})

interface AddFixedPaymentProps {
  onClose: () => void;
  hhId: string;
}
export const AddFixedPayment = forwardRef<BottomSheet, AddFixedPaymentProps>(function AddFixedPayment({ onClose, hhId }, ref) {
  const { t } = useTranslation('common', { keyPrefix: 'profile.householdDetail' })
  const { control, handleSubmit, formState: { errors, isDirty }, setValue } = useForm({
    defaultValues: {
      name: '',
      amount: '',
      url: '',
      reference: ''
    },
    resolver: zodResolver(schema)
  });
  const [days, toggleDay] = useReducer((state: number[], value: number | number[]) => {
    if (Array.isArray(value)) {
      return value
    } else {
      if (state.includes(value)) {
        return state.filter(v => v !== value);
      } else {
        return [...state, value]
      }
    }

  }, [])
  const { categories } = useListCategoryQ(hhId);
  const [category, setCategory] = useState<ICategory | null>(null);
  const { createFPayment } = useFPaymentM();
  const { update } = useUpdateFPM();
  const { deletePayment } = useDeleteFPM();

  const name = useSheetState(s => s.name);
  const amount = useSheetState(s => s.amount);
  const reference = useSheetState(s => s.reference);
  const url = useSheetState(s => s.url);
  const id = useSheetState(s => s.id);
  const cron = useSheetState(s => s.cron);
  const iCategory = useSheetState(s => s.category);

  useEffect(() => {
    setValue('name', name ? name : '');
    setValue('amount', amount ? formatPrice(amount) : '')
    setValue('reference', reference ? reference : '')
    setValue('url', url ? url : '')

    const days = cron ? cronDays(cron) : [];
    toggleDay(days);

    setCategory(iCategory || null);
  }, [name, amount, setValue, reference, url, cron, toggleDay, iCategory]);



  const onSubmit = (data: z.infer<typeof schema>) => {
    if (!days.length) return;
    if (!category) return;

    const cron = buildCron(days);

    if (id) {
      update({
        id,
        householdId: hhId,
        ...data,
        amount: numberFromPrice(data.amount),
        cron,
        categoryId: category.id
      })
    } else {
      createFPayment({
        cron,
        name: data.name,
        householdId: hhId,
        amount: numberFromPrice(data.amount),
        url: data.url || undefined,
        categoryId: category.id,
        reference: data.reference || undefined
      }).catch(console.error)
    }

    onClose();
  }

  const handleDelete = () => {
    if (!id) throw new Error("Invalid Fixed payment id");
    deletePayment({id, householdId: hhId})
    onClose();
  }

  return (
    <CommonSheet ref={ref}>
      <BottomSheetScrollView>
        <SheetHeader onClose={onClose} title={t('fixedPayments')} />
        <View className="px-card flex-col gap-sm">
          <CInput
            name="name"
            control={control}
            label={t('name')}
            error={errors.name?.message}
          />
          <NInput
            name="amount"
            control={control}
            label={t('amount')}
            error={errors.amount?.message}
          />
          <CInput
            keyboardType="url"
            name="url"
            control={control}
            label={t('url')}
            error={errors.url?.message}
          />
          <CInput
            name="reference"
            control={control}
            label={t('reference')}
            error={errors.reference?.message}
          />
          <View>
            <Small>{t('category')}</Small>
            <Small className="text-muted-foreground mb-sm">{t('selectACategory')}</Small>
            <RadioItem
              size={100}
              height={42}
              data={categories || []}
              onChange={setCategory}
              value={category}
              compareFn={compareCategories}
              renderItem={(item) => (
                <View className="pl-sm">
                  <CategoryChip className="h-size-categoryChip text-center" color={item.color}>{item.name}</CategoryChip>
                </View>
              )}
            />
          </View>
          <View>
            <P>{t('selectResetDays')}</P>
            <P className="text-muted-foreground">{t('selectOnWhichDays')}</P>
            {isDirty && !days.length && <Small className="text-destructive">{t('selectAtLeastOneDay')}</Small>}
            <DaySelector value={days} onChange={toggleDay} />
          </View>
          {id ? (
            <View className="flex-col gap-md">
              <Button onPress={handleSubmit(onSubmit)}>
                <Text>Update</Text>
              </Button>
              <Button onPress={handleDelete} variant="destructive">
                <Text>Delete</Text>
              </Button>
            </View>
          ) : (
            <Button onPress={handleSubmit(onSubmit)}>
              <Text>{t('save')}</Text>
            </Button>
          )}
        </View>
        <KeyboardView minHeight={150} />
      </BottomSheetScrollView>
    </CommonSheet>
  );

})
