import { CategoryChip } from "@/components/common/category-chip";
import { CommonSheet } from "@/components/common/common-sheet";
import { ConfirmSheet } from "@/components/common/confirm-sheet";
import { DaySelector } from "@/components/common/day-selector";
import { RadioItem } from "@/components/common/radio-item";
import { SheetHeader } from "@/components/common/sheet-header";
import { Button } from "@/components/common/ui/Button";
import { CInput, NInput } from "@/components/common/ui/Input";
import { Text } from "@/components/common/ui/Text";
import { Small } from "@/components/common/ui/Typography";
import { useListCategoryQ } from "@/modules/categories/hooks/query/list-category";
import { ICategory } from "@/modules/categories/models";
import { formatPrice, numberFromPrice, PRICE_REGEX } from "@/modules/common/utils/format";
import { useFPaymentM } from "@/modules/fixed-payment/hooks/mutation";
import { useUpdateFPM } from "@/modules/fixed-payment/hooks/mutation/update";
import { useDeleteFPM } from "@/modules/fixed-payment/hooks/mutation/delete";
import { IFixedPayment } from "@/modules/fixed-payment/models";
import { buildCron } from "@/modules/common/utils/cron/build-cron";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useWindowDimensions, View } from "react-native";
import { z } from "zod";
import { EditorProps, useEditor } from "../state";
import { paymentDays, toggleDay } from "../preferences";

const schema = z.object({
  name: z.string().trim().min(1),
  amount: z.string().regex(PRICE_REGEX),
  url: z.string().trim().url().or(z.literal("")),
  reference: z.string(),
});

export function AddFixedPayment({ household, item, onClose }: EditorProps<IFixedPayment>) {
  const householdId = household.id;
  const { t, close, busy, error, run, confirm, confirming, deletion } = useEditor(householdId, onClose);
  const { width, fontScale } = useWindowDimensions();
  const { control, handleSubmit, formState: { errors, isSubmitted } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: item?.name ?? "",
      amount: item ? formatPrice(item.amount) : "",
      reference: item?.reference ?? "",
      url: item?.url ?? "",
    },
  });
  const [days, setDays] = useState(() => paymentDays(item?.cron));
  const [category, setCategory] = useState<ICategory | null>(item?.category ?? null);
  const query = useListCategoryQ(householdId);
  const { createFPayment } = useFPaymentM();
  const { update } = useUpdateFPM();
  const { deletePayment } = useDeleteFPM();
  const save = handleSubmit(values => {
    if (!days.length || !category) return;
    const unchangedDays = item && paymentDays(item.cron).join() === days.join();
    const data = { ...values, householdId, categoryId: category.id,
      amount: numberFromPrice(values.amount), cron: unchangedDays ? item.cron : buildCron(days) };
    return run(async () => {
      if (item) await update({ ...data, id: item.id });
      else await createFPayment({ ...data, url: data.url || undefined, reference: data.reference || undefined });
    });
  });
  if (confirming && item) {
    return <ConfirmSheet {...deletion(t("deletePayment"), item.name, () => deletePayment({ id: item.id, householdId }))} />;
  }

  return (
    <CommonSheet presentation="modal" tall onDismiss={close}
      header={<SheetHeader icon="calendar" caption={household.name} onClose={close}
        title={t(item ? "editPayment" : "addPayment")} />}
      footer={<>
        {!!error && <Small accessibilityRole="alert" className="text-destructive">{error}</Small>}
        <Button disabled={busy} onPress={() => save()}><Text>{t(item ? "update" : "save")}</Text></Button>
      </>}>
      <CInput name="name" control={control} label={t("name")} error={errors.name?.message} />
      <NInput name="amount" control={control} label={t("amount")} error={errors.amount?.message} />
      <View style={{ flexDirection: width / fontScale >= 375 ? "row" : "column" }} className="gap-md">
        <View style={{ flexGrow: 1, flexBasis: width / fontScale >= 375 ? 0 : "auto" }}>
          <CInput keyboardType="url" autoCapitalize="none" name="url" control={control} label={t("url")} error={errors.url?.message} />
        </View>
        <View style={{ flexGrow: 1, flexBasis: width / fontScale >= 375 ? 0 : "auto" }}>
          <CInput name="reference" control={control} label={t("reference")} />
        </View>
      </View>
      <Small>{t("category")}</Small>
      {query.error ? <Button variant="secondary" onPress={() => query.refetch()}><Text>{t("retry")}</Text></Button> :
        <RadioItem size={120} height={44} data={query.categories ?? []} onChange={setCategory}
          value={category} compareFn={(a, b) => a.id === b.id}
          renderItem={entry => <CategoryChip color={entry.color}>{entry.name}</CategoryChip>} />}
      {query.categories?.length === 0 && <Small>{t("emptyCategories")}</Small>}
      {isSubmitted && !category && <Small className="text-destructive">{t("required")}</Small>}
      <View>
        <Small>{t("selectResetDays")}</Small>
        <Small className="text-muted-foreground">{t("selectOnWhichDays")}</Small>
        {isSubmitted && !days.length && <Small className="text-destructive">{t("selectAtLeastOneDay")}</Small>}
        <DaySelector value={days} onChange={day => setDays(current => toggleDay(current, day))} />
      </View>
      {item && <Button disabled={busy} variant="destructive-fill" onPress={confirm}>
        <Text>{t("deletePayment")}</Text>
      </Button>}
    </CommonSheet>
  );
}
