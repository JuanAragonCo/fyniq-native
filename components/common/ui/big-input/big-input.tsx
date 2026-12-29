import { View, TextInput } from "react-native";
import { RefObject, useImperativeHandle, useRef } from "react";
import { cn } from "@/lib/utils";
import { appStyle } from "@/modules/common/consts/style";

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
    <View className={cn("min-h-big-input justify-center px-card", containerClassName, error && "border border-danger")}>
      <TextInput
        cursorColor="#8c70f0"
        placeholder={placeholder}
        className={cn("w-full py-md text-title4 leading-title4 font-medium text-foreground placeholder:text-[#9d9ba3]", inputClassName, error && "placeholder:text-danger")}
        style={{ fontFamily: appStyle.fontFamily }}
        keyboardType={isNumber ? "number-pad" : "default"}
        ref={textRef as any}
        value={value}
        onChange={event => onChange(event.nativeEvent.text)}
      />
    </View>
  );
}
