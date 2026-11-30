import { useCallback, useEffect, useRef } from "react";
import { useContextMenu } from "./provider";
import { StyleProp, View, ViewProps } from "react-native";
import { Items } from "./types";


interface ContextMenuProps {
  items: Items;
  renderButton: (props: { show: () => void }) => React.ReactNode;
  className?: string;
  style?: StyleProp<ViewProps>;
  menuWidth?: number;
}
export function ContextMenu({ items, renderButton, style, className, menuWidth }: ContextMenuProps) {

  const { show } = useContextMenu();
  const viewRef = useRef<View>(null);

  const handleShow = useCallback(() => {
    const view = viewRef.current;
    if (!view) return;

    view.measure((_x, _y, _w, _h, pageX, pageY) => {
      show(pageX, pageY, items, menuWidth)
    })
  }, [items, show]);

  useEffect(() => {
    const view = viewRef.current
    if (!view) return;



  }, []);

  return (
    <View style={style} className={className} ref={viewRef}>
      {renderButton({ show: handleShow })}
    </View>
  );

}
