import typography from '@tailwindcss/typography';

// Colores definidos en public/apps/shared/tokens.css: así cambian solos entre modo claro y oscuro
const token = (name) => `rgb(var(--c-${name}) / <alpha-value>)`;
const shades = (color, list) => Object.fromEntries(list.map((n) => [n, token(`${color}-${n}`)]));

/** @type {import('tailwindcss').Config} */
export default {
	darkMode: 'class',
	content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
	theme: {
		extend: {
			fontFamily: {
				mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'Liberation Mono', 'Courier New', 'monospace'],
				sans: ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
			},
			keyframes: {
				marquee: {
					'0%': { transform: 'translateX(0%)' },
					'100%': { transform: 'translateX(-50%)' },
				},
				float: {
					'0%, 100%': { transform: 'translateY(0px)' },
					'50%': { transform: 'translateY(-8px)' },
				},
				pulseGlow: {
					'0%, 100%': { opacity: '0.4', transform: 'scale(1)' },
					'50%': { opacity: '0.9', transform: 'scale(1.03)' },
				},
				shimmer: {
					'0%': { backgroundPosition: '-1000px 0' },
					'100%': { backgroundPosition: '1000px 0' },
				},
				slideInUp: {
					'0%': { transform: 'translateY(20px)', opacity: '0' },
					'100%': { transform: 'translateY(0)', opacity: '1' },
				},
				scaleIn: {
					'0%': { transform: 'scale(0.9)', opacity: '0' },
					'100%': { transform: 'scale(1)', opacity: '1' },
				},
			},
			animation: {
				marquee: 'marquee 28s linear infinite',
				float: 'float 5s ease-in-out infinite',
				'pulse-glow': 'pulseGlow 3s ease-in-out infinite',
				shimmer: 'shimmer 3s linear infinite',
				'slide-in-up': 'slideInUp 0.5s ease-out',
				'scale-in': 'scaleIn 0.3s ease-out',
			},
			colors: {
				void: token('void'), // fondo de la web
				ink: token('ink'), // blanco sobre oscuro, casi negro sobre claro
				cyan: shades('cyan', [50, 100, 200, 300, 400, 500, 600, 900]),
				rose: shades('rose', [300, 400]),
				accent: {
					cyan: '#00f0ff',
					amber: '#f59e0b',
					emerald: '#10b981',
				},
			},
		},
	},
	plugins: [typography],
}
