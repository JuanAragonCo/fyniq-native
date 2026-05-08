import BottomSheet from "@gorhom/bottom-sheet";
import { forwardRef } from "react";
import { SheetBackdrop } from "../sheet-backdrop";
import { SheetBackground } from "../sheet-background";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface CommonSheetProps {
  children?: React.ReactNode;
  onDismiss?: () => void;
}
export const CommonSheet = forwardRef<BottomSheet, CommonSheetProps>(function CommonSheet({ children, onDismiss }, ref) {
  const insets = useSafeAreaInsets();
  return (
    <BottomSheet onClose={onDismiss} topInset={insets.top} ref={ref} index={-1} backdropComponent={SheetBackdrop} backgroundComponent={SheetBackground}>
      {children}
    </BottomSheet>
  );
})
