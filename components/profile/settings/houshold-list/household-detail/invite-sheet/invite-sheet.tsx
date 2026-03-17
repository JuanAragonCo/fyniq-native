import { SheetBackdrop } from "@/components/common/sheet-backdrop";
import { SheetBackground } from "@/components/common/sheet-background";
import { SheetHeader } from "@/components/common/sheet-header";
import { P } from "@/components/common/ui/Typography";
import BottomSheet, { BottomSheetView } from "@gorhom/bottom-sheet";
import { forwardRef } from "react";
import { useTranslation } from "react-i18next";

interface InviteSheetProps {
  onClose: () => void;
}
export const InviteSheet = forwardRef<BottomSheet, InviteSheetProps>(function InviteSheet({onClose}, ref) {
  const { t } = useTranslation('common', {keyPrefix: 'profile.householdDetail'})
  return (
  <BottomSheet index={-1} backdropComponent={SheetBackdrop} backgroundComponent={SheetBackground} ref={ref}>
      <BottomSheetView>
        <SheetHeader onClose={onClose} title={t('invite')}/>
        <P>Share</P>
      </BottomSheetView>
    </BottomSheet>
  );
})
