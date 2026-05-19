/** @type {import('tailwindcss').Config} */
export default {
  content: ["./src/**/*.{astro,html,js,jsx,ts,tsx,vue,svelte}"],
  theme: {
    extend: {
      colors: {
        // Override these in tenant-tokens.css or via @theme inline.
        brand: {
          primary: "var(--brand-primary, #0F0F0F)",
          accent: "var(--brand-accent, #C9A86A)",
          surface: "var(--brand-surface, #FAFAFA)",
          ink: "var(--brand-ink, #1A1A1A)",
        },
      },
      fontFamily: {
        heading: "var(--font-heading, 'Fraunces, serif')",
        body: "var(--font-body, 'Inter, sans-serif')",
      },
    },
  },
  plugins: [],
};
