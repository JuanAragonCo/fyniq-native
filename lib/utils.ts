import { type ClassValue, clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";
import { appStyle } from "@/modules/common/consts/style";

const sizeTokens = Object.keys(appStyle.size.primitive).map(name => `size-${name}`);
const typographyTokens = Object.keys(appStyle.typography).map(name => name === "bodyLarge" ? "body-large" : name);

const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      spacing: [
        ...Object.keys(appStyle.spacing),
        "input-web", "input-native", "button", "button-native",
        "button-small", "button-large", "button-large-native", "big-input",
        ...sizeTokens,
      ],
      text: typographyTokens,
      leading: typographyTokens,
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
