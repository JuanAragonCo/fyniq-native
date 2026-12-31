import { CommonSheet } from "@/components/common/common-sheet";
import { SheetHeader } from "@/components/common/sheet-header";
import { Button } from "@/components/common/ui/Button";
import { CInput } from "@/components/common/ui/Input";
import { Text } from "@/components/common/ui/Text";
import { Small } from "@/components/common/ui/Typography";
import { useModifyHouseholdM } from "@/modules/households/hooks/mutations/modify";
import { useGlobalState } from "@/modules/common/state";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { EditorProps, useEditor } from "../state";

export function RenameSheet({ household, onClose }: EditorProps<never>) {
  const { t, close, busy, run, error } = useEditor(household.id, onClose);
  const { modify } = useModifyHouseholdM();
  const { control, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { name: household.name },
    resolver: zodResolver(z.object({ name: z.string().trim().min(1) })),
  });
  const save = handleSubmit(({ name }) => run(async () => {
    await modify({ id: household.id, name });
    const { selectedHousehold, setHousehold } = useGlobalState.getState();
    if (selectedHousehold?.id === household.id) setHousehold({ ...selectedHousehold, name });
  }));
  return (
    <CommonSheet presentation="modal" onDismiss={close}
      header={<SheetHeader caption={household.name} title={t("rename")} icon="edit-2" onClose={close} />}>
      <CInput control={control} name="name" label={t("name")} error={errors.name?.message} />
      {!!error && <Small accessibilityRole="alert" className="text-destructive">{error}</Small>}
      <Button disabled={busy} onPress={() => save()}><Text>{t("save")}</Text></Button>
    </CommonSheet>
  );
}
