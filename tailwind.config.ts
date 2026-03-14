import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/app/**/*.{ts,tsx}",
    "./src/lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: "hsl(var(--card))",
        "card-foreground": "hsl(var(--card-foreground))",
        muted: "hsl(var(--muted))",
        "muted-foreground": "hsl(var(--muted-foreground))",
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        primary: "hsl(var(--primary))",
        "primary-foreground": "hsl(var(--primary-foreground))",
        secondary: "hsl(var(--secondary))",
        "secondary-foreground": "hsl(var(--secondary-foreground))",
        accent: "hsl(var(--accent))",
        "accent-foreground": "hsl(var(--accent-foreground))",
        success: "hsl(var(--success))",
        warning: "hsl(var(--warning))",
        destructive: "hsl(var(--destructive))",
        ring: "hsl(var(--ring))",
      },
      fontFamily: {
        sans: ["var(--font-jakarta)", "system-ui", "sans-serif"],
        display: ["var(--font-grotesk)", "system-ui", "sans-serif"],
        mono: ["var(--font-ibm-plex-mono)", "ui-monospace", "monospace"],
      },
      borderRadius: {
        lg: "1.75rem",
        md: "1.25rem",
        sm: "1rem",
      },
      boxShadow: {
        soft: "0 24px 60px -32px rgba(15, 23, 42, 0.25)",
        panel: "0 30px 80px -40px rgba(15, 23, 42, 0.35)",
        lift: "0 12px 40px -22px rgba(15, 23, 42, 0.25)",
      },
      backgroundImage: {
        "grid-fade":
          "linear-gradient(to right, rgba(15, 23, 42, 0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(15, 23, 42, 0.04) 1px, transparent 1px)",
        "hero-glow":
          "radial-gradient(circle at 20% 15%, rgba(37, 99, 235, 0.18), transparent 40%), radial-gradient(circle at 80% 0%, rgba(20, 184, 166, 0.18), transparent 45%)",
      },
    },
  },
  plugins: [],
};

export default config;
