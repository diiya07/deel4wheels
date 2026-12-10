import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        charcoal: '#1F2124',
        gunmetal: '#3A4148',
        racingred: '#E10600',
        flameorange: '#FF7A00',
        offwhite: '#F7F7F5',
        lightgrey: '#E6E8EA',
      },
    },
  },
  plugins: [],
};

export default config;
