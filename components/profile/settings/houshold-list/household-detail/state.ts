import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useQueryClient } from "@tanstack/react-query";
import { HOUSEHOLD_SUMMARY_Q_KEY } from "@/modules/households/const";
import { IHousehold } from "@/modules/households/models";

export interface EditorProps<T> {
  household: IHousehold;
  item?: T;
  onClose: () => void;
}

// The caller mounts one editor per open. Draft fields never outlive that editor.
export function useEditor(householdId: string, onClose: () => void) {
  const { t } = useTranslation("common", { keyPrefix: "profile.householdDetail" });
  const client = useQueryClient();
  const lock = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState(false);
  const close = () => {
    if (!lock.current) onClose();
  };
  const run = async (operation: () => Promise<unknown>) => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      await operation();
      void client.invalidateQueries({ queryKey: HOUSEHOLD_SUMMARY_Q_KEY(householdId) });
      onClose();
    } catch {
      setError(t("failed"));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };
  function deletion(label: string, name: string, remove: () => Promise<unknown>) {
    return {
      destructive: true, isLoading: busy, error,
      title: label, confirmText: label, description: t("remove", { name }),
      onConfirm: () => run(remove),
      onCancel: () => { setConfirming(false); setError(""); },
    };
  }
  return { t, busy, error, run, close, confirming, deletion,
    confirm: () => { setError(""); setConfirming(true); } };
}
