/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        sage: {
          DEFAULT: "#4A7856",
          dark: "#33563D",
          light: "#E7EEE5",
        },
        mango: {
          DEFAULT: "#E8A33D",
          dark: "#C5822A",
          light: "#FBEBD2",
        },
        berry: {
          DEFAULT: "#B5495B",
          light: "#F6DDE1",
        },
        ink: "#1F2A1F",
        canvas: "#F6F7F2",
      },
      fontFamily: {
        display: ["'Fraunces'", "serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'IBM Plex Mono'", "monospace"],
      },
      borderRadius: {
        plate: "999px",
      },
    },
  },
  plugins: [],
};
