import { Control, Controller, FieldPath, FieldValues } from "react-hook-form";
import { Input, InputProps } from "./input";
import { View } from "react-native";
import { Small } from "../Typography";

interface CInputProps<TFieldValues extends FieldValues = FieldValues, TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>, TTransformedValues = TFieldValues> extends InputProps {
  control: Control<TFieldValues, any, TTransformedValues>;
  name: TName;
  label?: string;
}
export function CInput<TFieldValues extends FieldValues = FieldValues, TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>, TTransformedValues = TFieldValues>({ control, name, label, ...props }: CInputProps<TFieldValues, TName, TTransformedValues>) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field: { onChange, value } }) => (
        <View className="flex-col gap-2">
          {!!label && (
            <Small className="ml-4 text-muted-foreground">{label}</Small>
          )}
          <Input value={value} onChangeText={onChange} {...props} />
        </View>
      )}
    />
  );
}
