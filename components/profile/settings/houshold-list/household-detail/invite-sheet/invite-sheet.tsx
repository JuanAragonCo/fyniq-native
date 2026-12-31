import { CommonSheet } from "@/components/common/common-sheet";
import { SheetHeader } from "@/components/common/sheet-header";
import { P } from "@/components/common/ui/Typography";
import { useTranslation } from "react-i18next";
import { useWindowDimensions, View } from "react-native";
import QRCode from "react-native-qrcode-skia";
import { Buttons } from "./buttons";
import { genInviteCode } from "@/modules/common/utils/gen-invite-code/gen-invite-code";
import { IHouseholdMember } from "@/modules/households/models";
import { EditorProps } from "../state";

export function InviteSheet({ household, item, onClose }: EditorProps<IHouseholdMember>) {
  const { t } = useTranslation("common", { keyPrefix: "profile.householdDetail" });
  const size = Math.min(210, useWindowDimensions().width - 100);
  const url = item?.inviteCode && genInviteCode(item.inviteCode);
  return (
    <CommonSheet presentation="modal" onDismiss={onClose}
      header={<SheetHeader caption={household.name} icon="user-plus" title={t("invite")} onClose={onClose} />}>
      {url ? <>
        <P>{t("scan", { household: household.name })}</P>
        <View className="self-center bg-white p-card rounded-2xl">
          <QRCode value={url} size={size} />
        </View>
        <Buttons url={url} />
      </> : <P>{t("noInvite")}</P>}
    </CommonSheet>
  );
}
