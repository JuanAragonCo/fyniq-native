import { useEffect } from "react";
import { AppState } from "react-native";

export function useFocus(cb: () => void, dependencies: any[]) {

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (newState) => {
      if (newState === 'active') {
        cb();
      }
    });

    return () => subscription.remove();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dependencies]);
}
