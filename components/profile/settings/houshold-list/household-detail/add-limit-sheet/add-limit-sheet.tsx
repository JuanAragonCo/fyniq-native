import { CommonSheet } from "@/components/common/common-sheet";
import { ConfirmSheet } from "@/components/common/confirm-sheet";
import { SheetHeader } from "@/components/common/sheet-header";
import { Button } from "@/components/common/ui/Button";
import { CColorPicker } from "@/components/common/ui/color-picker";
import { CInput, NInput } from "@/components/common/ui/Input";
import { Text } from "@/components/common/ui/Text";
import { Small } from "@/components/common/ui/Typography";
import { useForm } from "react-hook-form";
import { EditorProps, useEditor } from "../state";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCreateLimitM } from "@/modules/expending-limit/hooks/mutation";
import { useUpdateLimitM } from "@/modules/expending-limit/hooks/mutation/update";
import { useDeleteLimitM } from "@/modules/expending-limit/hooks/mutation/delete";
import { IExpendingLimit } from "@/modules/expending-limit/models/expending-limit.model";
import { formatPrice, numberFromPrice, PRICE_REGEX } from "@/modules/common/utils/format";


const schema = z.object({
  name: z.string().trim().min(1),
  color: z.string().min(1),
  amount: z.string().regex(PRICE_REGEX),
});

export function AddLimitSheet({ household, item, onClose }: EditorProps<IExpendingLimit>) {
  const { t, busy, error, close, run, confirm, confirming, deletion } = useEditor(household.id, onClose);
  const { control, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: item?.name ?? "",
      color: item?.color ?? "#43ad4d",
      amount: item ? formatPrice(item.amount) : "",
    },
  });
  const { create } = useCreateLimitM();
  const { update } = useUpdateLimitM();
  const { delete: deleteLimit } = useDeleteLimitM(household.id);
  const save = handleSubmit(values => run(async () => {
    const data = { ...values, amount: numberFromPrice(values.amount), householdId: household.id };
    if (item) await update({ ...data, id: item.id });
    else await create(data);
  }));
  if (confirming && item) {
    return <ConfirmSheet {...deletion(t("deleteLimit"), item.name || t("limits"), () => deleteLimit({id: item.id}))} />;
  }

  return (
    <CommonSheet presentation="modal" onDismiss={close}
      header={<SheetHeader icon="sliders" caption={household.name}
        title={t(item ? "editLimit" : "addLimit")} onClose={close} />}
      footer={<Button disabled={busy} onPress={() => save()}><Text>{t(item ? "update" : "save")}</Text></Button>}>
      <CInput control={control} name="name" label={t("name")} error={errors.name?.message} />
      <NInput control={control} name="amount" label={t("amount")} error={errors.amount?.message} />
      <Small>{t("color")}</Small>
      <CColorPicker control={control} name="color" />
      {item && <Button variant="destructive-fill" disabled={busy} onPress={confirm}>
        <Text>{t("deleteLimit")}</Text>
      </Button>}
      {!!error && <Small accessibilityRole="alert" className="text-destructive">{error}</Small>}
    </CommonSheet>
  );
}
