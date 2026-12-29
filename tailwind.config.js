const { hairlineWidth } = require('nativewind/theme');
const appStyle = require('./modules/common/consts/style-values.json');
const typography = appStyle.typography;
const spacing = Object.fromEntries(
  Object.entries(appStyle.spacing).map(([name, value]) => [name, `${value}px`])
);
const fontSize = Object.fromEntries(
  Object.entries(typography).map(([name, value]) => [
    name === 'bodyLarge' ? 'body-large' : name,
    [`${value.size}px`, `${value.lineHeight}px`],
  ])
);
const lineHeight = Object.fromEntries(
  Object.entries(typography).map(([name, value]) => [
    name === 'bodyLarge' ? 'body-large' : name,
    `${value.lineHeight}px`,
  ])
);
const height = {
  'input-web': `${appStyle.size.input.webHeight}px`,
  'input-native': `${appStyle.size.input.nativeHeight}px`,
  button: `${appStyle.size.button.default}px`,
  'button-native': `${appStyle.size.button.nativeDefault}px`,
  'button-small': `${appStyle.size.button.small}px`,
  'button-large': `${appStyle.size.button.large}px`,
  'button-large-native': `${appStyle.size.button.nativeLarge}px`,
  'big-input': `${appStyle.size.bigInputMinHeight}px`,
  ...Object.fromEntries(
    Object.entries(appStyle.size.primitive).map(([name, value]) => [`size-${name}`, `${value}px`])
  ),
};
/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      fontFamily: {
        sans: [appStyle.fontFamily],
      },
      fontSize,
      lineHeight,
      fontWeight: appStyle.fontWeight,
      spacing,
      height,
      width: height,
      minHeight: {
        'big-input': `${appStyle.size.bigInputMinHeight}px`,
      },
      borderRadius: {
        card: `${appStyle.radius.card}px`,
      },
      colors: {
        input: {
          DEFAULT: 'var(--border)',
          background: 'hsl(var(--input-background))'
        },
        whiteCard: {
          DEFAULT: 'var(--white-card)'
        },
        success: {
          DEFAULT: 'hsl(var(--success))'
        },
        danger: {
          DEFAULT: 'var(--danger)'
        },
        border: 'var(--border)',
        divider: 'var(--divider)',
        ring: 'hsl(var(--ring))',
        background: {
          DEFAULT: 'hsl(var(--background))',
          dark: 'hsl(var(--background-dark))'
        },
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
      },
      borderWidth: {
        hairline: hairlineWidth(),
      },
      keyframes: {
        'accordion-down': {
          from: { height: '0' },
          to: { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: '0' },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};
