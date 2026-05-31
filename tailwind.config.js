/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {
      // 自定义主题色（电商场景常用红色系）
      colors: {
        brand: {
          DEFAULT: '#ef4444',
          dark: '#dc2626',
        },
      },
    },
  },
  plugins: [
    // Tailwind 3.3+ 已内置 line-clamp，无需额外插件
  ],
};
