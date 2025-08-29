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
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        // Felt Design System Colors
        felt: {
          warm: '#F4E4C1',    // Cream felt
          earth: '#8B7355',   // Brown felt
          sage: '#9CAF88',    // Green felt
          sky: '#A8C8EC',     // Blue felt
          sunset: '#F4A261',  // Orange felt
          coral: '#FF6B9D',   // Pink felt
          lavender: '#C8B9FF', // Purple felt
        },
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
      boxShadow: {
        'felt': '0 8px 32px rgba(0, 0, 0, 0.12), inset 0 2px 0 rgba(255, 255, 255, 0.3)',
        'felt-pressed': '0 4px 16px rgba(0, 0, 0, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.2)',
        'felt-hover': '0 12px 40px rgba(0, 0, 0, 0.15), inset 0 3px 0 rgba(255, 255, 255, 0.4)',
        'felt-soft': '0 6px 24px rgba(0, 0, 0, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.2)',
      },
      fontFamily: {
        'child-friendly': ['Fredoka One', 'cursive'],
        'parent': ['Inter', 'sans-serif'],
        'nunito': ['Nunito', 'sans-serif'],
        sans: ["var(--font-sans)"],
        fredoka: ["var(--font-fredoka)"],
        serif: ["var(--font-serif)"],
        mono: ["var(--font-mono)"],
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
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate"), require("@tailwindcss/typography")],
} satisfies Config;