import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { Backdrop, Container, ContextItem } from "./components";
import { Items } from "./types";
import { Dimensions, View } from "react-native";
import { useSharedValue, withTiming } from "react-native-reanimated";
import { scheduleOnRN, scheduleOnUI } from "react-native-worklets";
import { DEFAULT_ANIMATION_TIME } from "./consts";
import { DEFAULT_CONTAINER_WIDTH } from "./components/consts";

const windowWidth = Dimensions.get('screen').width;


const ContextMenuContext = createContext({
  show: (_x: number, _y: number, _items: Items, _width?: number) => { }
});

export const useContextMenu = () => useContext(ContextMenuContext);

interface ContextMenuProviderProps {
  children?: React.ReactNode;
  animationTime?: number;
  containerWidth?: number;
}
export function ContextMenuProvider({ children, animationTime = DEFAULT_ANIMATION_TIME, containerWidth = DEFAULT_CONTAINER_WIDTH }: ContextMenuProviderProps) {

  const [isVisible, setIsVisible] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0, width: containerWidth });
  const [items, setItems] = useState<Items>([]);

  const progress = useSharedValue(0);

  const hide = useCallback(() => {
    scheduleOnUI(() => {
      'worklet';
      progress.value = withTiming(0, {duration: animationTime}, () => {
        scheduleOnRN(setIsVisible, false)
      });
    })
  }, [progress, animationTime]);


  const show = useCallback((x: number, y: number, items: Items, width = containerWidth) => {

    const cX = x + width >= windowWidth ? windowWidth - width - 16 : x;


    setIsVisible(true);
    setPosition({ x: cX, y, width });
    setItems(items);
    scheduleOnUI(() => {
      'worklet'
      progress.value = withTiming(1, {duration: animationTime});
    })
  }, [progress, animationTime, containerWidth]);

  const value = useMemo(() => ({
    show
  }), [show]);


  return (
    <ContextMenuContext.Provider value={value}>
      {children}
      {isVisible && (
        <View className="absolute left-0 top-0 w-full h-full right-0 bottom-0">
          <Backdrop progress={progress} onPress={hide} />
          <Container progress={progress} width={position.width} style={{ left: position.x, top: position.y }}>
            {items.map(item => item && (
              <ContextItem icon={item.icon} onHide={hide} onPress={item.onPress} label={item.label} key={item.id} />
            ))}
          </Container>
        </View>
      )}
    </ContextMenuContext.Provider>
  );
}
