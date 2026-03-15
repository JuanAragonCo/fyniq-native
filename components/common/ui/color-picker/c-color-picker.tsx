import { Control, Controller, FieldPath, FieldValues } from "react-hook-form";
import { ColorPicker, ColorPickerProps } from "./color-picker";

interface CColorPickerProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
  TTransformedValues = TFieldValues
> extends Omit<ColorPickerProps, 'value' | 'onChange'> {
  name: TName;
  control: Control<TFieldValues, any, TTransformedValues>
}
export function CColorPicker<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
  TTransformedValues = TFieldValues
>({control, name}: CColorPickerProps<TFieldValues, TName, TTransformedValues>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({field: {value, onChange}}) => (
        <ColorPicker value={value} onChange={onChange}/>
      )}
    />
  );
}
