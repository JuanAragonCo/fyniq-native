import { ComponentPropsWithoutRef, ElementRef, forwardRef } from "react";
import { TextInput } from "react-native";
import { cn } from "@/lib/utils";
import { appStyle } from "@/modules/common/consts/style";

export type InputProps = ComponentPropsWithoutRef<typeof TextInput>;

const Input = forwardRef<
  ElementRef<typeof TextInput>,
  InputProps
>(({ className, placeholderClassName, ...props }, ref) => {
  return (
    <TextInput
      ref={ref}
      className={cn(
        "web:flex h-input-web native:h-input-native web:w-full rounded-full border border-input bg-input-background px-md web:py-sm text-foreground placeholder:text-muted-foreground web:ring-offset-background file:border-0 file:bg-transparent file:font-medium web:focus-visible:outline-none web:focus-visible:ring-1 web:focus-visible:ring-ring web:focus-visible:ring-offset-0",
        props.editable === false && "opacity-50 web:cursor-not-allowed",
        className
      )}
      style={[{ fontFamily: appStyle.fontFamily, fontSize: appStyle.typography.body.size, lineHeight: appStyle.typography.body.lineHeight }, props.style]}
      placeholderClassName={cn("text-muted-foreground", placeholderClassName)}
      {...props}
    />
  );
});

Input.displayName = "Input";

export { Input };
