/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // --- Core UI Colors ---
        background: "var(--background)",
        foreground: "var(--foreground)",
        'text-primary': "var(--text-primary)",
        'border-color': "var(--border-color)",

        // --- Brand Colors ---
        'brand-green': "var(--brand-green)",
        'brand-green-dark': "var(--brand-green-dark)",

        // --- Palettes (now using CSS variables) ---
        emerald: {
          50: 'var(--emerald-50)',
          500: 'var(--emerald-500)',
          600: 'var(--emerald-600)',
          700: 'var(--emerald-700)',
          // Note: You can add the other emerald shades here if they are in your globals.css
        },
        gray: {
          50: 'var(--gray-50)',
          100: 'var(--gray-100)',
          200: 'var(--gray-200)',
          300: 'var(--gray-300)',
          600: 'var(--gray-600)',
          700: 'var(--gray-700)',
          800: 'var(--gray-800)',
          900: 'var(--gray-900)',
        },
      },
      fontFamily: {
        sans: ['var(--font-geist-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-geist-mono)', 'monospace'],
      },
    },
  },
  plugins: [],
};