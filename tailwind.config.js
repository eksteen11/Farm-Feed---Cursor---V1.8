/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f9f0',
          100: '#dcf2dc',
          500: '#3d693d',
          600: '#2f522f',
          700: '#274127',
        },
        secondary: {
          500: '#db4a39',
          600: '#dc2626',
          700: '#b91c1c',
        },
        charcoal: '#1F2937',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Poppins', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'card': '0 4px 16px rgba(0, 0, 0, 0.08)',
        'card-hover': '0 8px 25px rgba(0, 0, 0, 0.12)',
      },
      spacing: {
        'section': '3rem', // 48px
        'content': '2rem', // 32px
        'elements': '1.5rem', // 24px
      },
    },
  },
  plugins: [],
}
