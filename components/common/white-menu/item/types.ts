export interface BaseMenuItem {
  label: string;
  icon?: React.FunctionComponent<{color?: string}>,
  onPress?: () => void;
}

export interface DetailedMenuItem extends BaseMenuItem {
  description1: string;
  description2: string;
}

export interface ButtonMenuItem extends BaseMenuItem {
  button: true;
}

export interface DisplayItem extends BaseMenuItem {
  display: string;
}

export type MenuItem = DetailedMenuItem | BaseMenuItem | ButtonMenuItem | DisplayItem;

export function isDetailed(item : MenuItem) : item is DetailedMenuItem {
  return "description1" in item;
}

export function isButton(item: MenuItem): item is ButtonMenuItem {
  return "button" in item && item.button === true
}

export function isDisplay(item: MenuItem): item is DisplayItem {
  return "display" in item && !!item.display
}
