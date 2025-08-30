import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./client/index.html", "./client/src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        'card': '12px',
        'xl': '12px',
      },
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        card: {
          DEFAULT: "var(--card)",
          foreground: "var(--card-foreground)",
        },
        popover: {
          DEFAULT: "var(--popover)",
          foreground: "var(--popover-foreground)",
        },
        primary: {
          DEFAULT: "var(--primary)",
          foreground: "var(--primary-foreground)",
        },
        secondary: {
          DEFAULT: "var(--secondary)",
          foreground: "var(--secondary-foreground)",
        },
        muted: {
          DEFAULT: "var(--muted)",
          foreground: "var(--muted-foreground)",
        },
        accent: {
          DEFAULT: "var(--accent)",
          foreground: "var(--accent-foreground)",
        },
        destructive: {
          DEFAULT: "var(--destructive)",
          foreground: "var(--destructive-foreground)",
        },
        border: "var(--border)",
        input: "var(--input)",
        ring: "var(--ring)",
        chart: {
          "1": "var(--chart-1)",
          "2": "var(--chart-2)",
          "3": "var(--chart-3)",
          "4": "var(--chart-4)",
          "5": "var(--chart-5)",
        },
        sidebar: {
          DEFAULT: "var(--sidebar-background)",
          foreground: "var(--sidebar-foreground)",
          primary: "var(--sidebar-primary)",
          "primary-foreground": "var(--sidebar-primary-foreground)",
          accent: "var(--sidebar-accent)",
          "accent-foreground": "var(--sidebar-accent-foreground)",
          border: "var(--sidebar-border)",
          ring: "var(--sidebar-ring)",
        },
        // Felt Design System Color Palette
        felt: {
          warm: '#F4E4C1',    // Cream felt
          earth: '#8B7355',   // Brown felt
          sage: '#9CAF88',    // Green felt
          sky: '#A8C8EC',     // Blue felt
          sunset: '#F4A261',  // Orange felt
          berry: '#D63384',   // Berry felt
          lavender: '#B19CD9', // Lavender felt
          mint: '#6BCABE',    // Mint felt
        },
        // Playful Modern Color Palette
        "primary-purple": "var(--primary-purple)",
        "primary-blue": "var(--primary-blue)",
        "ocean-teal": "var(--ocean-teal)",
        "forest-green": "var(--forest-green)",
        "sunshine-yellow": "var(--sunshine-yellow)",
        "coral-pink": "var(--coral-pink)",
        "lavender": "var(--lavender)",
        "mint-fresh": "var(--mint-fresh)",
        "warm-orange": "var(--warm-orange)",
        "sky-blue": "var(--sky-blue)",
      },
      fontFamily: {
        sans: ["var(--font-sans)"],
        nunito: ["var(--font-nunito)"],
        fredoka: ["var(--font-fredoka)"],
        serif: ["var(--font-serif)"],
        mono: ["var(--font-mono)"],
        'child-friendly': ['Fredoka One', 'cursive'],
        'parent': ['Inter', 'sans-serif'],
      },
      boxShadow: {
        'felt': '0 8px 32px rgba(0, 0, 0, 0.12), inset 0 2px 0 rgba(255, 255, 255, 0.3)',
        'felt-pressed': '0 4px 16px rgba(0, 0, 0, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.2)',
        'felt-soft': '0 4px 20px rgba(0, 0, 0, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.4)',
        'felt-float': '0 12px 40px rgba(0, 0, 0, 0.15), inset 0 2px 0 rgba(255, 255, 255, 0.35)',
      },
      textShadow: {
        'felt': '1px 1px 2px rgba(0, 0, 0, 0.1)',
        'felt-soft': '0.5px 0.5px 1px rgba(0, 0, 0, 0.08)',
      },
      backdropBlur: {
        'felt': '8px',
      },
      spacing: {
        '18': '4.5rem',
        '22': '5.5rem'
      },
      keyframes: {
        "accordion-down": {
          from: {
            height: "0",
          },
          to: {
            height: "var(--radix-accordion-content-height)",
          },
        },
        "accordion-up": {
          from: {
            height: "var(--radix-accordion-content-height)",
          },
          to: {
            height: "0",
          },
        },
        "feltBounce": {
          "0%": {
            transform: "scale(1) translateY(0px)",
          },
          "50%": {
            transform: "scale(1.05) translateY(-4px)",
          },
          "100%": {
            transform: "scale(1) translateY(0px)",
          },
        },
        "feltFloat": {
          "0%, 100%": {
            transform: "translateY(0px) rotate(0deg)",
          },
          "25%": {
            transform: "translateY(-8px) rotate(1deg)",
          },
          "50%": {
            transform: "translateY(-15px) rotate(0deg)",
          },
          "75%": {
            transform: "translateY(-8px) rotate(-1deg)",
          },
        },
        "feltGlow": {
          "0%": {
            boxShadow: "0 0 20px rgba(244, 228, 193, 0.4)",
          },
          "100%": {
            boxShadow: "0 0 30px rgba(244, 228, 193, 0.6)",
          },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "felt-bounce": "feltBounce 0.6s ease-out",
        "felt-float": "feltFloat 3s ease-in-out infinite",
        "felt-glow": "feltGlow 2s ease-in-out infinite alternate",
      },
    },
  },
  plugins: [require("tailwindcss-animate"), require("@tailwindcss/typography")],
} satisfies Config;
