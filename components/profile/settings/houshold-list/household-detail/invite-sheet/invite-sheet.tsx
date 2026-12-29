import { SheetBackdrop } from "@/components/common/sheet-backdrop";
import { SheetBackground } from "@/components/common/sheet-background";
import { SheetHeader } from "@/components/common/sheet-header";
import { Large } from "@/components/common/ui/Typography";
import BottomSheet, { BottomSheetView } from "@gorhom/bottom-sheet";
import { forwardRef, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Dimensions, View } from "react-native";
import QRCode from 'react-native-qrcode-skia';
import { RadialGradient } from "@shopify/react-native-skia";
import { Buttons } from "./buttons";
import { useGlobalState } from "@/modules/common/state";
import { useProfileQ } from "@/modules/profile/hooks/query";
import { genInviteCode } from "@/modules/common/utils/gen-invite-code/gen-invite-code";
import { appStyle } from "@/modules/common/consts/style";

const size = Dimensions.get('window').width - 128;

interface InviteSheetProps {
  onClose: () => void;
}
export const InviteSheet = forwardRef<BottomSheet, InviteSheetProps>(function InviteSheet({ onClose }, ref) {
  const { t } = useTranslation('common', { keyPrefix: 'profile.householdDetail' })
  const currentHousehold = useGlobalState(s => s.selectedHousehold);
  const { profile } = useProfileQ();

  const inviteCode = useMemo(() => {
    if (!profile || !currentHousehold) return null;

    const member = currentHousehold.members.find(member => member.profile.id === profile.id)
    if (!member) return null;

    return member.inviteCode;
  }, [currentHousehold, profile]);

  const inviteUrl = useMemo(() => inviteCode &&  genInviteCode(inviteCode), [inviteCode])

  if (!inviteUrl) return null;

  return (
    <BottomSheet index={-1} backdropComponent={SheetBackdrop} backgroundComponent={SheetBackground} ref={ref}>
      <BottomSheetView className="pb-huge">
        <SheetHeader onClose={onClose} title={t('invite')} />
        <View className="p-card gap-card">
          <QRCode
            value={inviteUrl}
            size={size}
            shapeOptions={{
              shape: "rounded",
              eyePatternShape: "rounded",
              eyePatternGap: appStyle.size.invite.qrGap,
              gap: appStyle.size.invite.qrGap
            }}
            logoAreaSize={appStyle.size.invite.qrLogoArea}
            logo={
              <View style={{
                height: appStyle.size.invite.logoHeight,
                aspectRatio: 1,
                justifyContent: 'center',
                alignItems: 'center',
              }}>
                <Large>🦊</Large>
              </View>
            }
          >
            <RadialGradient c={{ x: 100, y: 100 }} r={100} colors={["#FF6363", "#733434"]} />
          </QRCode>
          <Buttons url={inviteUrl} size={size} />
        </View>
      </BottomSheetView>
    </BottomSheet>
  );
})
