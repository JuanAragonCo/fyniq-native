import { View } from "react-native";
import { useKeyboardState } from "./state";
import { useKeyboardState as useKeyboardStateController } from "react-native-keyboard-controller";

interface KeyboardViewProps {
  minHeight?: number;
  onShow?: (height: number) => void;
}
export function KeyboardView({ minHeight = 0, onShow }: KeyboardViewProps) {
  const isVisible = useKeyboardState(s => s.isVisible);
  const heightMap = useKeyboardState(s => s.height);
  const type = useKeyboardState(s => s.currentType);

  const controller = useKeyboardStateController();

  const isRealVisible = isVisible || controller.isVisible;
  const selectedHeight = isVisible ? heightMap[type] : controller.height;

  if (!isRealVisible && !minHeight) return null;

  return (
    <View
      onLayout={e => onShow?.(e.nativeEvent.layout.height)}
      style={{
        height: Math.max(isRealVisible ? selectedHeight : 0, minHeight)
      }}
    />
  );
}
