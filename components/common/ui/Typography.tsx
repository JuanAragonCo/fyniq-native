import { forwardRef } from "react";
import * as Slot from "@rn-primitives/slot";
import { SlottableTextProps, TextRef } from "@rn-primitives/types";
import { Platform, Role } from "react-native";
import { cn } from "@/lib/utils";
import { appStyle } from "@/modules/common/consts/style";
import { Text as RNText } from "./Text";

const typographyStyle = (variant: keyof typeof appStyle.typography) => {
  const { size, lineHeight, letterSpacing } = appStyle.typography[variant];
  return {
    fontFamily: appStyle.fontFamily,
    fontSize: size,
    lineHeight,
    ...(letterSpacing === undefined ? {} : { letterSpacing }),
  };
};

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
        style={[typographyStyle("title1"), props.style]}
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
          "web:scroll-m-20 pb-sm  text-foreground font-semibold tracking-tight first:mt-0 web:select-text",
          className
        )}
        ref={ref}
        {...props}
        style={[typographyStyle("title2"), props.style]}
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
        style={[typographyStyle("title3"), props.style]}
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
        style={[typographyStyle("title4"), props.style]}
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
        style={[typographyStyle("body"), props.style]}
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
          "mt-lg native:mt-card border-l-2 border-border pl-lg native:pl-md  text-foreground italic web:select-text",
          className
        )}
        ref={ref}
        {...props}
        style={[typographyStyle("body"), props.style]}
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
          "relative rounded-md bg-muted px-[0.3rem] py-[0.2rem] text-caption leading-caption text-foreground font-semibold web:select-text",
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
        style={[typographyStyle("bodyLarge"), props.style]}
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
        style={[typographyStyle("title4"), props.style]}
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
        style={[typographyStyle("display"), props.style]}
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
        style={[typographyStyle("body"), props.style]}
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
        style={[typographyStyle("body"), props.style]}
      />
    );
  }
);

Muted.displayName = "Muted";

export { BlockQuote, Code, H1, H2, H3, H4, Large, Lead, Muted, P, Small, ExtraLarge };
