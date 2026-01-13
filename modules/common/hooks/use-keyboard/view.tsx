import { View } from "react-native";
import { useKeyboardState } from "./state";
import { useKeyboardState as useKeyboardStateController } from "react-native-keyboard-controller";

interface KeyboardViewProps {
  minHeight?: number;
}
export function KeyboardView({ minHeight = 0 }: KeyboardViewProps) {
  const isVisible = useKeyboardState(s => s.isVisible);
  const heightMap = useKeyboardState(s => s.height);
  const type = useKeyboardState(s => s.currentType);

  console.log({isVisible, heightMap, type})

  const controller = useKeyboardStateController();

  const isRealVisible = isVisible || controller.isVisible;

  if (!isRealVisible && !minHeight) return null;

  const selectedHeight = isVisible ? heightMap[type] : controller.height;

  return (
    <View
      style={{
        height: Math.max(isRealVisible ? selectedHeight : 0, minHeight)
      }}
    />
  );
}
