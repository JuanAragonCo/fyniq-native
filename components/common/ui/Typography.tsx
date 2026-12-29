import { forwardRef } from "react";
import * as Slot from "@rn-primitives/slot";
import { SlottableTextProps, TextRef } from "@rn-primitives/types";
import { Platform, Role } from "react-native";
import { cn } from "@/lib/utils";
import { appStyle } from "@/modules/common/consts/style";
import { Text as RNText } from "./Text";

const H1 = forwardRef<TextRef, SlottableTextProps>(
  ({ className, asChild = false, ...props }, ref) => {
    const Component = asChild ? Slot.Text : RNText;
    return (
      <Component
        role="heading"
        aria-level="1"
        className={cn(
          "web:scroll-m-20  text-foreground font-extrabold tracking-tight web:select-text",
          className
        )}
        ref={ref}
        {...props}
        style={[{ fontSize: appStyle.typography.title1.size, lineHeight: appStyle.typography.title1.lineHeight }, props.style]}
      />
    );
  }
);

H1.displayName = "H1";

const H2 = forwardRef<TextRef, SlottableTextProps>(
  ({ className, asChild = false, ...props }, ref) => {
    const Component = asChild ? Slot.Text : RNText;
    return (
      <Component
        role="heading"
        aria-level="2"
        className={cn(
          "web:scroll-m-20 pb-2  text-foreground font-semibold tracking-tight first:mt-0 web:select-text",
          className
        )}
        ref={ref}
        {...props}
        style={[{ fontSize: appStyle.typography.title2.size, lineHeight: appStyle.typography.title2.lineHeight }, props.style]}
      />
    );
  }
);

H2.displayName = "H2";

const H3 = forwardRef<TextRef, SlottableTextProps>(
  ({ className, asChild = false, ...props }, ref) => {
    const Component = asChild ? Slot.Text : RNText;
    return (
      <Component
        role="heading"
        aria-level="3"
        className={cn(
          "web:scroll-m-20  text-foreground font-semibold tracking-tight web:select-text",
          className
        )}
        ref={ref}
        {...props}
        style={[{ fontSize: appStyle.typography.title3.size, lineHeight: appStyle.typography.title3.lineHeight }, props.style]}
      />
    );
  }
);

H3.displayName = "H3";

const H4 = forwardRef<TextRef, SlottableTextProps>(
  ({ className, asChild = false, ...props }, ref) => {
    const Component = asChild ? Slot.Text : RNText;
    return (
      <Component
        role="heading"
        aria-level="4"
        className={cn(
          "web:scroll-m-20  text-foreground font-semibold tracking-tight web:select-text",
          className
        )}
        ref={ref}
        {...props}
        style={[{ fontSize: appStyle.typography.title4.size, lineHeight: appStyle.typography.title4.lineHeight }, props.style]}
      />
    );
  }
);

H4.displayName = "H4";

const P = forwardRef<TextRef, SlottableTextProps>(
  ({ className, asChild = false, ...props }, ref) => {
    const Component = asChild ? Slot.Text : RNText;
    return (
      <Component
        className={cn(" text-foreground web:select-text", className)}
        ref={ref}
        {...props}
        style={[{ fontSize: appStyle.typography.body.size, lineHeight: appStyle.typography.body.lineHeight }, props.style]}
      />
    );
  }
);
P.displayName = "P";

const BlockQuote = forwardRef<TextRef, SlottableTextProps>(
  ({ className, asChild = false, ...props }, ref) => {
    const Component = asChild ? Slot.Text : RNText;
    return (
      <Component
        role={Platform.OS === "web" ? ("blockquote" as Role) : undefined}
        className={cn(
          "mt-6 native:mt-4 border-l-2 border-border pl-6 native:pl-3  text-foreground italic web:select-text",
          className
        )}
        ref={ref}
        {...props}
        style={[{ fontSize: appStyle.typography.body.size, lineHeight: appStyle.typography.body.lineHeight }, props.style]}
      />
    );
  }
);

BlockQuote.displayName = "BlockQuote";

const Code = forwardRef<TextRef, SlottableTextProps>(
  ({ className, asChild = false, ...props }, ref) => {
    const Component = asChild ? Slot.Text : RNText;
    return (
      <Component
        role={Platform.OS === "web" ? ("code" as Role) : undefined}
        className={cn(
          "relative rounded-md bg-muted px-[0.3rem] py-[0.2rem] text-sm text-foreground font-semibold web:select-text",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);

Code.displayName = "Code";

const Lead = forwardRef<TextRef, SlottableTextProps>(
  ({ className, asChild = false, ...props }, ref) => {
    const Component = asChild ? Slot.Text : RNText;
    return (
      <Component
        className={cn(
          " text-muted-foreground web:select-text",
          className
        )}
        ref={ref}
        {...props}
        style={[{ fontSize: appStyle.typography.bodyLarge.size, lineHeight: appStyle.typography.bodyLarge.lineHeight }, props.style]}
      />
    );
  }
);

Lead.displayName = "Lead";

const Large = forwardRef<TextRef, SlottableTextProps>(
  ({ className, asChild = false, ...props }, ref) => {
    const Component = asChild ? Slot.Text : RNText;
    return (
      <Component
        className={cn(
          " text-foreground font-semibold web:select-text",
          className
        )}
        ref={ref}
        {...props}
        style={[{ fontSize: appStyle.typography.title4.size, lineHeight: appStyle.typography.title4.lineHeight }, props.style]}
      />
    );
  }
);

Large.displayName = "Large";

const ExtraLarge = forwardRef<TextRef, SlottableTextProps>(
  ({ className, asChild = false, ...props }, ref) => {
    const Component = asChild ? Slot.Text : RNText;
    return (
      <Component
        className={cn(
          "web:scroll-m-20  text-foreground font-semibold tracking-tight web:select-text",
          className
        )}
        ref={ref}
        {...props}
        style={[{ fontSize: appStyle.typography.display.size, lineHeight: appStyle.typography.display.lineHeight }, props.style]}
      />
    );
  }
);

ExtraLarge.displayName = "ExtraLarge";

const Small = forwardRef<TextRef, SlottableTextProps>(
  ({ className, asChild = false, ...props }, ref) => {
    const Component = asChild ? Slot.Text : RNText;
    return (
      <Component
        className={cn(
          " text-foreground font-medium web:select-text",
          className
        )}
        ref={ref}
        {...props}
        style={[{ fontSize: appStyle.typography.body.size, lineHeight: appStyle.typography.body.lineHeight }, props.style]}
      />
    );
  }
);

Small.displayName = "Small";

const Muted = forwardRef<TextRef, SlottableTextProps>(
  ({ className, asChild = false, ...props }, ref) => {
    const Component = asChild ? Slot.Text : RNText;
    return (
      <Component
        className={cn(
          " text-muted-foreground web:select-text",
          className
        )}
        ref={ref}
        {...props}
        style={[{ fontSize: appStyle.typography.body.size, lineHeight: appStyle.typography.body.lineHeight }, props.style]}
      />
    );
  }
);

Muted.displayName = "Muted";

export { BlockQuote, Code, H1, H2, H3, H4, Large, Lead, Muted, P, Small, ExtraLarge };
