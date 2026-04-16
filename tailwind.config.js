/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  safelist: [
    'animate-spin', 'animate-bounce', 'animate-pulse',
    'rotate-180', 'grid-cols-2', 'grid-cols-4',
  ],
  theme: { extend: {} },
  plugins: [],
}
