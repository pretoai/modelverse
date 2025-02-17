/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    screens: {
      'sm': '576px',     // Small devices (matches ng-zorro)
      'md': '768px',     // Medium devices
      'lg': '992px',     // Large devices
      'xl': '1200px',    // Extra large devices
      '2xl': '1600px',   // Extra extra large devices
    },
    extend: {
      colors: {
        primary: {
          DEFAULT: '#3498db',
          50: '#f0f9ff',
          100: '#e6f2ff',
          200: '#b8e0ff',
          300: '#7cc4ff',
          400: '#40a8ff',
          500: '#3498db',
          600: '#2980b9',
          700: '#1f6fa0',
          800: '#165986',
          900: '#0d4269'
        },
        secondary: {
          DEFAULT: '#2ecc71',
          50: '#f0fff4',
          100: '#e6ffea',
          200: '#b8f5c1',
          300: '#8aeb98',
          400: '#5ce06e',
          500: '#2ecc71',
          600: '#25b162',
          700: '#1c9652',
          800: '#137b41',
          900: '#0a6131'
        }
      },
      fontFamily: {
        'sans': ['Inter', 'ui-sans-serif', 'system-ui'],
        'display': ['Inter Tight', 'ui-sans-serif', 'system-ui']
      },
      boxShadow: {
        'subtle': '0 2px 4px rgba(0, 0, 0, 0.1)',
        'card': '0 4px 6px rgba(0, 0, 0, 0.1)'
      },
      borderRadius: {
        'large': '1rem',
        'xlarge': '1.5rem'
      }
    },
  },
  plugins: [], 
  corePlugins: {
    preflight: true, 
  }
}
