import type { TextStyle } from 'react-native';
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

export const typographyStyle = (variant: keyof typeof appStyle.typography): TextStyle => {
  const { size, lineHeight, weight, letterSpacing } = appStyle.typography[variant];
  return {
    fontFamily: appStyle.fontFamily,
    fontSize: size,
    lineHeight,
    fontWeight: weight as TextStyle['fontWeight'],
    ...(letterSpacing === undefined ? {} : { letterSpacing }),
  };
};
