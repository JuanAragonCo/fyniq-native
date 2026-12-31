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
  subtitle?: string;
  initials?: string;
  onPress?: () => void;
  color?: string;
}

export interface DisplayColor extends BaseMenuItem {
  color: string;
  single?: boolean;
  color2: string;
  label2: string;
  onPress?: () => void;
  onPress2?: () => void;
}

export type MenuItem = DetailedMenuItem | BaseMenuItem | ButtonMenuItem | DisplayItem | DisplayColor;

export function isDetailed(item : MenuItem) : item is DetailedMenuItem {
  return "description1" in item;
}

export function isButton(item: MenuItem): item is ButtonMenuItem {
  return "button" in item && item.button === true
}

export function isDisplay(item: MenuItem): item is DisplayItem {
  return "display" in item && !!item.display
}

export function isDisplayColor(item: MenuItem): item is DisplayColor {
  const labels = ["color", "color2", "label2"];
  return labels.every(label => label in item)
}
