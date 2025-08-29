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

        // 3D Felt Design System
        felt: {
          warm: '#F4E4C1',    // Cream felt
          earth: '#8B7355',   // Brown felt
          sage: '#9CAF88',    // Green felt
          sky: '#A8C8EC',     // Blue felt
          sunset: '#F4A261',  // Orange felt
          coffee: '#5D4037',  // Dark brown
          cream: '#FFF8F0',   // Light cream
          tan: '#E8D7B9',     // Tan felt
        },
      },
      boxShadow: {
        'felt': 'var(--felt-shadow)',
        'felt-pressed': 'var(--felt-shadow-pressed)',
        'felt-soft': 'var(--felt-shadow-soft)',
        'felt-medium': 'var(--felt-shadow-medium)',
        'felt-strong': 'var(--felt-shadow-strong)',
        'felt-inner': 'var(--felt-shadow-inner)',
      },
      fontFamily: {
        'child-friendly': ['Fredoka One', 'cursive'],
        'parent': ['Inter', 'sans-serif'],
      },
      backgroundImage: {
        'felt-texture': 'var(--felt-texture)',
        'patch-texture': 'var(--patch-texture)',
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "feltPulse": {
          '0%, 100%': {
            boxShadow: 'var(--felt-shadow-soft)',
            transform: 'translateY(0)',
          },
          '50%': {
            boxShadow: 'var(--felt-shadow-medium)',
            transform: 'translateY(-2px)',
          },
        },
        "feltFloat": {
          '0%, 100%': {
            transform: 'translateY(0px) rotate(0deg)',
          },
          '33%': {
            transform: 'translateY(-10px) rotate(1deg)',
          },
          '66%': {
            transform: 'translateY(-5px) rotate(-1deg)',
          },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "felt-pulse": "feltPulse 2s ease-in-out infinite",
        "felt-float": "feltFloat 6s ease-in-out infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate"), require("@tailwindcss/typography")],
} satisfies Config;