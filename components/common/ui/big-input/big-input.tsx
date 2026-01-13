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

}
export function BigInput({ value, onChange, ref, isNumber, placeholder, error }: BigInputProps) {
  const textRef = useRef<TextInput>(null);

  useImperativeHandle(ref, () => ({
    focus: () => textRef.current?.focus()
  }), [])

  return (
    <View>
      <TextInput
        cursorColor="#8c70f0"
        placeholder={placeholder}
        className={twMerge("text-4xl text-accent font-bold my-2 placeholder:text-[#9d9ba3]", error && 'placeholder:text-danger border-b border-danger')}
        keyboardType={isNumber ? "number-pad" : "default"}
        ref={textRef as any}
        value={value}
        onChange={event => onChange(event.nativeEvent.text)}
      />
    </View>
  );
}
