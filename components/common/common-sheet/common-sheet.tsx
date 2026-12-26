import BottomSheet from "@gorhom/bottom-sheet";
import { forwardRef } from "react";
import { SheetBackdrop } from "../sheet-backdrop";
import { SheetBackground } from "../sheet-background";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface CommonSheetProps {
  children?: React.ReactNode;
  onDismiss?: () => void;
  enablePanDownToClose?: boolean;
}
export const CommonSheet = forwardRef<BottomSheet, CommonSheetProps>(function CommonSheet({ children, onDismiss, enablePanDownToClose = false }, ref) {
  const insets = useSafeAreaInsets();
  return (
    <BottomSheet containerStyle={{ position: 'absolute', zIndex: 100, elevation: 100 }} onClose={onDismiss} topInset={insets.top} ref={ref} index={-1} enablePanDownToClose={enablePanDownToClose} backdropComponent={SheetBackdrop} backgroundComponent={SheetBackground}>
      {children}
    </BottomSheet>
  );
})
