import { useEffect } from "react";
import { useKeyboardState } from "./state";
import { useKeyboardState as useKeyboardStateController } from "react-native-keyboard-controller";

export function useKeyboard() {
  const state = useKeyboardState();
  const controller = useKeyboardStateController();
  const { setHeight } = state;

  useEffect(() => {
    console.log({type: controller.type, height: controller.height})

    if (controller.type === 'decimal-pad' || controller.type === 'number-pad') {
      setHeight('numeric', controller.height);
    } else if (controller.type === 'default') {
      setHeight('regular', controller.height)
    }

  }, [controller.height, controller.type, setHeight]);

  return {
    isVisible: state.isVisible || controller.isVisible,
    showKeyboard: state.showKeyboard,
  }
}
