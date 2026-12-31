import { CommonSheet } from "@/components/common/common-sheet";
import { ConfirmSheet } from "@/components/common/confirm-sheet";
import { SheetHeader } from "@/components/common/sheet-header";
import { Button } from "@/components/common/ui/Button";
import { CColorPicker } from "@/components/common/ui/color-picker";
import { CInput } from "@/components/common/ui/Input";
import { Text } from "@/components/common/ui/Text";
import { Small } from "@/components/common/ui/Typography";
import { useForm } from "react-hook-form";
import { EditorProps, useEditor } from "../state";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCreateCategoryM } from "@/modules/categories/hooks/mutation/create-category";
import { useUpdateCategory } from "@/modules/categories/hooks/mutation/update-category";
import { useDeleteCategoryM } from "@/modules/categories/hooks/mutation/delete-category";
import { ICategory } from "@/modules/categories/models";

const schema = z.object({
  name: z.string().trim().min(1),
  color: z.string().min(1),
});

export function AddCategorySheet({ household, item, onClose }: EditorProps<ICategory>) {
  const { t, busy, error, close, run, confirm, confirming, deletion } = useEditor(household.id, onClose);
  const { control, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: item?.name ?? "",
      color: item?.color ?? "#43ad4d",
    },
  });
  const { create } = useCreateCategoryM(household.id);
  const { update } = useUpdateCategory(household.id);
  const { deleteCategory } = useDeleteCategoryM(household.id);
  const save = handleSubmit(data => run(async () => {
    if (item) await update({ ...data, id: item.id });
    else await create(data);
  }));
  if (confirming && item) {
    return <ConfirmSheet {...deletion(t("deleteCategory"), item.name || t("category"), () => deleteCategory(item.id))} />;
  }

  return (
    <CommonSheet presentation="modal" onDismiss={close}
      header={<SheetHeader icon="grid" caption={household.name}
        title={t(item ? "editCategory" : "createCategory")} onClose={close} />}
      footer={<Button disabled={busy} onPress={() => save()}><Text>{t(item ? "update" : "save")}</Text></Button>}>
      <CInput control={control} name="name" label={t("name")} error={errors.name?.message} />
      <Small>{t("color")}</Small>
      <CColorPicker control={control} name="color" />
      {item && <Button variant="destructive-fill" disabled={busy} onPress={confirm}>
        <Text>{t("deleteCategory")}</Text>
      </Button>}
      {!!error && <Small accessibilityRole="alert" className="text-destructive">{error}</Small>}
    </CommonSheet>
  );
}
