// @ts-check

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { defineConfig, fontProviders } from 'astro/config';

// https://astro.build/config
export default defineConfig({
	site: 'https://jagnyesh.github.io',
	integrations: [mdx(), sitemap()],
	// Every font is served from this site, so pages make no third-party font requests.
	fonts: [
		{
			// Anek Latin, by Ek Type in Mumbai. The file is cut down to Latin letters, weights 400 to 800 and widths 75 to 100.
			provider: fontProviders.local(),
			name: 'Anek Latin',
			cssVariable: '--font-anek',
			options: {
				variants: [
					{
						src: ['./src/assets/fonts/anek-latin.woff2'],
						weight: '400 800',
						style: 'normal',
						stretch: '75% 100%',
					},
				],
			},
			fallbacks: ['system-ui', 'sans-serif'],
		},
		{
			provider: fontProviders.fontsource(),
			name: 'IBM Plex Mono',
			cssVariable: '--font-plex-mono',
			weights: [400, 500],
			styles: ['normal'],
			subsets: ['latin'],
			fallbacks: ['ui-monospace', 'monospace'],
		},
	],
	markdown: {
		shikiConfig: {
			themes: { light: 'github-light', dark: 'github-dark' },
			// Emit both themes as CSS variables so global.css can follow prefers-color-scheme.
			defaultColor: false,
		},
	},
});
