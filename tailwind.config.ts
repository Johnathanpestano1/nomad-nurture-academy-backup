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
      fontFamily: {
        sans: ["var(--font-sans)"],
        nunito: ["var(--font-nunito)"],
        fredoka: ["var(--font-fredoka)"],
        serif: ["var(--font-serif)"],
        mono: ["var(--font-mono)"],
      },
      spacing: {
        '18': '4.5rem',
        '22': '5.5rem'
      },
      boxShadow: {
        'felt': '0 8px 32px rgba(0, 0, 0, 0.12), inset 0 2px 0 rgba(255, 255, 255, 0.3)',
        'felt-pressed': '0 4px 16px rgba(0, 0, 0, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.2)',
        'felt-soft': '0 2px 8px rgba(139, 115, 85, 0.1)',
        'felt-medium': '0 4px 16px rgba(139, 115, 85, 0.15)',
        'felt-strong': '0 8px 32px rgba(139, 115, 85, 0.2)',
        'felt-inner': 'inset 0 2px 4px rgba(139, 115, 85, 0.1)',
      },
      backgroundImage: {
        'felt-texture': "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='4' height='4' viewBox='0 0 4 4'%3E%3Cpath fill='%23ffffff' fill-opacity='0.05' d='M1 3h1v1H1V3zm2-2h1v1H3V1z'%3E%3C/path%3E%3C/svg%3E\")",
        'patch-texture': 'radial-gradient(circle at center, rgba(255,255,255,0.1) 1px, transparent 1px)',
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
