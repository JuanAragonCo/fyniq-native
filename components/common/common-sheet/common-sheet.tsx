import BottomSheet, { type BottomSheetProps } from "@gorhom/bottom-sheet";
import { forwardRef } from "react";
import { SheetBackdrop } from "../sheet-backdrop";
import { SheetBackground } from "../sheet-background";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface CommonSheetProps {
  children?: React.ReactNode;
  onDismiss?: () => void;
  enablePanDownToClose?: boolean;
  snapPoints?: BottomSheetProps['snapPoints'];
  enableDynamicSizing?: boolean;
  hideHandle?: boolean;
}
export const CommonSheet = forwardRef<BottomSheet, CommonSheetProps>(function CommonSheet({ children, onDismiss, enablePanDownToClose = false, snapPoints, enableDynamicSizing, hideHandle = false }, ref) {
  const insets = useSafeAreaInsets();
  return (
    <BottomSheet containerStyle={{ position: 'absolute', zIndex: 100, elevation: 100 }} onClose={onDismiss} topInset={insets.top} ref={ref} index={-1} snapPoints={snapPoints} enableDynamicSizing={enableDynamicSizing} enablePanDownToClose={enablePanDownToClose} handleComponent={hideHandle ? null : undefined} backdropComponent={SheetBackdrop} backgroundComponent={SheetBackground}>
      {children}
    </BottomSheet>
  );
})
