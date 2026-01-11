import { BottomSheetBackdrop } from "@gorhom/bottom-sheet";
import { SharedValue } from "react-native-reanimated";

interface SheetBackdropProps {
  animatedIndex: SharedValue<number>;
  animatedPosition: SharedValue<number>;

}
export function SheetBackdrop({ animatedIndex, animatedPosition }: SheetBackdropProps) {
  return (
    <BottomSheetBackdrop
      appearsOnIndex={0}
      disappearsOnIndex={-1}
      animatedIndex={animatedIndex} 
      animatedPosition={animatedPosition} 
    />
  );
}
