import { View, TextInput } from "react-native";
import { RefObject, useImperativeHandle, useRef } from "react";
import { twMerge } from "tailwind-merge";

export interface BigInputFns {
  focus: () => void;
}

export interface BigInputProps {
  value: string;
  onChange: (value: string) => void;
  ref?: RefObject<BigInputFns | null>;
  isNumber?: boolean;
  placeholder?: string;
  error?: string;
  containerClassName?: string;
  inputClassName?: string;

}
export function BigInput({ value, onChange, ref, isNumber, placeholder, error, containerClassName, inputClassName }: BigInputProps) {
  const textRef = useRef<TextInput>(null);

  useImperativeHandle(ref, () => ({
    focus: () => textRef.current?.focus()
  }), [])

  return (
    <View className={twMerge("min-h-16 justify-center px-4", containerClassName, error && "border border-danger")}>
      <TextInput
        cursorColor="#8c70f0"
        placeholder={placeholder}
        className={twMerge("w-full py-3 text-xl font-medium text-foreground placeholder:text-[#9d9ba3]", inputClassName, error && "placeholder:text-danger")}
        keyboardType={isNumber ? "number-pad" : "default"}
        ref={textRef as any}
        value={value}
        onChange={event => onChange(event.nativeEvent.text)}
      />
    </View>
  );
}
