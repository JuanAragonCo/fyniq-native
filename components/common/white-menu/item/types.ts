export interface BaseMenuItem {
  label: string;
  icon?: React.FunctionComponent,
  onPress?: () => void;
}

export interface DetailedMenuItem extends BaseMenuItem {
  description1: string;
  description2: string;
}

export type MenuItem = DetailedMenuItem | BaseMenuItem;

export function isDetailed(item : MenuItem) : item is DetailedMenuItem {
  return "description1" in item;
}
