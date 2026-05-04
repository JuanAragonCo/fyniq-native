import { Control, Controller, FieldPath, FieldValues } from "react-hook-form";
import { Input, InputProps } from "./input";
import { View } from "react-native";
import { Small } from "../Typography";

interface CInputProps<TFieldValues extends FieldValues = FieldValues, TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>, TTransformedValues = TFieldValues> extends InputProps {
  control: Control<TFieldValues, any, TTransformedValues>;
  name: TName;
  label?: string;
  error?: string;
}
export function CInput<TFieldValues extends FieldValues = FieldValues, TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>, TTransformedValues = TFieldValues>({ control, name, label, error, ...props }: CInputProps<TFieldValues, TName, TTransformedValues>) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field: { onChange, value } }) => (
        <View className="flex-col gap-2">
          {!!label && (
            <Small className="ml-4">{label}</Small>
          )}
          <Input value={value} onChangeText={onChange} {...props} />
          {!!error && (
            <Small className="text-destructive ml-4">{error}</Small>
          )}
        </View>
      )}
    />
  );
}
