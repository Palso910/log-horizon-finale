import type { Config } from "tailwindcss";

// Les couleurs viennent de variables CSS (design tokens) → changement de thème instantané.
const v = (n: string) => `rgb(var(--${n}) / <alpha-value>)`;

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: { bg: v("bg"), surface: v("surface"), a: v("a"), b: v("b"), accent: v("accent"), on: v("on") },
    },
  },
  plugins: [],
} satisfies Config;
