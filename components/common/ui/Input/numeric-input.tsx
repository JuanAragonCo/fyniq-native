import { Control, Controller, FieldPath, FieldValues } from "react-hook-form";
import { Input, InputProps } from "./input";
import { Small } from "../Typography";
import { View } from "react-native";
import { formatPrice } from "@/modules/common/utils/format";

function changePrice(onChange: (value: string) => void) {
  return function(value: string) {
    if (value === "" || value === "$") {
      onChange("")
    } else {
      const numbers = value.replace(/\D+/g, '')
      onChange(
        formatPrice(Number(numbers))
      )
    }
  }
}

interface NumericInputProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
  TTransformedValues = TFieldValues
> extends InputProps {
  control: Control<TFieldValues, any, TTransformedValues>,
  name: TName,
  label?: string;
  error?: string;
}
export function NInput<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
  TTransformedValues = TFieldValues
>({ name, control, label, error, ...rest }: NumericInputProps<TFieldValues, TName, TTransformedValues>) {

  return (
    <Controller
      name={name}
      control={control}
      render={({ field: { value, onChange } }) => (
        <View>
          {!!label && <Small className="pl-card pb-sm">{label}</Small>}
          <Input keyboardType="numeric" value={value} onChangeText={changePrice(onChange)} {...rest} />
          {!!error && <Small className="pl-card">{error}</Small>}
        </View>
      )}

    />
  );

}
