import styleValues from './style-values.json';

type TypographyToken = {
  size: number;
  lineHeight: number;
  weight: string;
  letterSpacing?: number;
};

type AppStyle = {
  fontFamily: string;
  fontWeight: Readonly<Record<string, string>>;
  spacing: Readonly<Record<string, number>>;
  typography: Readonly<Record<string, TypographyToken>>;
  radius: Readonly<Record<string, number>>;
  size: {
    input: { webHeight: number; nativeHeight: number };
    button: { default: number; nativeDefault: number; small: number; large: number; nativeLarge: number };
    bigInputMinHeight: number;
    avatar: number;
    householdLogo: number;
    hairline: number;
    fixedPaymentCard: { height: number; maxWidth: number };
    bundleUpdate: Readonly<Record<string, number>>;
    invite: Readonly<Record<string, number>>;
    primitive: Readonly<Record<string, number>>;
  };
};

/** Shared visual values used by NativeWind and app components. */
export const appStyle = styleValues as AppStyle;
