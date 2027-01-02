import { Control, Controller, FieldPath, FieldValues } from "react-hook-form";
import { BigInput, BigInputProps } from "./big-input";
import { formatPrice } from "@/modules/common/utils/format";

const transformer = {
  number: {
    inFn(value: number | undefined) {
      if (!value) return "";
      return formatPrice(value);
    },
    outFn(value: string) {
      const nums = value.replace(/[^0-9,]/g, "").replace(",", ".");
      const nVal = Number(nums)
      return Number.isNaN(nVal) ? undefined : nVal;
    }
  },
  string: {
    inFn(value: string | undefined) {
      return value || "";
    },
    outFn(value: string) {
      return value;
    }
  }
}


interface CBigInputProps<TFieldValues extends FieldValues = FieldValues, TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>, TTransformedValues = TFieldValues> extends Omit<BigInputProps, 'onChange' | 'value'> {
  name: TName;
  control: Control<TFieldValues, any, TTransformedValues>;

}
export function CBigInput<TFieldValues extends FieldValues = FieldValues, TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>, TTransformedValues = TFieldValues>({ name, control, ...props }: CBigInputProps<TFieldValues, TName, TTransformedValues>) {

  const { inFn, outFn } = transformer[props.isNumber ? 'number' : 'string'];


  return (
    <Controller
      name={name}
      control={control}
      render={({ field: { value, onChange } }) => (
        <BigInput
          {...props}
          value={inFn(value)}
          onChange={value => onChange(outFn(value))}
        />
      )}
    />
  );
}
