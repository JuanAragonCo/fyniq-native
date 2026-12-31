import { notificationService } from "@/modules/common/services/notification.service";
import { useTranslation } from "react-i18next";
import Clipboard from "@react-native-clipboard/clipboard";
import Share from "react-native-share";
import { Button } from "@/components/common/ui/Button";
import { Text } from "@/components/common/ui/Text";

export function Buttons({ url }: { url: string }) {
  const { t } = useTranslation("common", { keyPrefix: "profile.householdDetail" });
  return (
    <>
      <Button onPress={() => Share.open({ url, failOnCancel: false }).catch(() => notificationService.error({ text1: t("failed") }))}>
        <Text>{t("share")}</Text>
      </Button>
      <Button variant="ghost" onPress={() => {
        Clipboard.setString(url);
        notificationService.success({ text1: t("invitationCopied") });
      }}><Text>{t("copy")}</Text></Button>
    </>
  );
}
