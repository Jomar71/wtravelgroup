/** @type {import('tailwindcss').Config} */
const config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        obsidian: "#050505",
        carbon: "#0F0F0F",
        "carbon-soft": "#161616",
        gold: {
          DEFAULT: "#D4AF37",
          light: "#F3E5AB",
          dark: "#997A00",
        },
        ivory: "#FFFFFF",
        pearl: "#E0E0E0",
      },
      fontFamily: {
        display: ["var(--font-cinzel)", "Georgia", "serif"],
        sans: ["var(--font-montserrat)", "system-ui", "sans-serif"],
      },
      letterSpacing: {
        regal: "0.18em",
        wide2: "0.28em",
      },
      backgroundImage: {
        "gold-gradient":
          "linear-gradient(135deg, #997A00 0%, #D4AF37 45%, #F3E5AB 70%, #D4AF37 100%)",
        "gold-sheen":
          "linear-gradient(110deg, #F3E5AB 0%, #D4AF37 35%, #997A00 70%, #F3E5AB 100%)",
        "hero-veil":
          "linear-gradient(180deg, rgba(5,5,5,0.72) 0%, rgba(5,5,5,0.42) 45%, #050505 100%)",
      },
      boxShadow: {
        gold: "0 0 30px rgba(212, 175, 55, 0.18)",
        "gold-lg": "0 12px 48px rgba(212, 175, 55, 0.26)",
      },
      animation: {
        "gold-shimmer": "shimmer 6s linear infinite",
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "0% 50%" },
          "100%": { backgroundPosition: "200% 50%" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
