import BottomSheet from "@gorhom/bottom-sheet";
import { forwardRef } from "react";
import { SheetBackdrop } from "../sheet-backdrop";
import { SheetBackground } from "../sheet-background";

interface CommonSheetProps {
  children?: React.ReactNode;
}
export const CommonSheet = forwardRef<BottomSheet, CommonSheetProps>(function CommonSheet({ children }, ref) {
  return (
    <BottomSheet ref={ref} index={-1} backdropComponent={SheetBackdrop} backgroundComponent={SheetBackground}>
      {children}
    </BottomSheet>
  );
})
