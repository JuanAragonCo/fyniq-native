export interface IContextItem {
  label: string;
  id: string;
  onPress?: () => void;
  icon?: React.ElementType
}
export type Items = (IContextItem | null)[]
