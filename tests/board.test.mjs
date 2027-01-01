// Guards the photo behind the home page. Run `npm run build` first: these read the built pages.
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { test } from 'node:test';
import sharp from 'sharp';

const page = (name) => readFileSync(`dist/${name}index.html`, 'utf8');
const home = page('');
const board = home.match(/<div[^>]*data-board[^>]*>[\s\S]*?<\/div>\s*<\/div>/)?.[0] ?? '';
const files = [...new Set([...board.matchAll(/(?:src|srcset)="(\/_astro\/[^" ]+)"/g)].map((m) => `dist${m[1]}`))];
const sheet = readFileSync('src/styles/global.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const colors = Object.fromEntries([...(sheet.match(/\.on-board \{([^}]*)\}/)?.[1] ?? '').matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})\b/g)].map((m) => [m[1], m[2]]));
const css = [...home.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map((m) => readFileSync(`dist${m[1]}`, 'utf8')).join('\n')
	+ [...home.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');

const linear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const light = ([r, g, b]) => 0.2126 * linear(r / 255) + 0.7152 * linear(g / 255) + 0.0722 * linear(b / 255);
const rgb = (hex) => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));
const contrast = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

/** The brightest the photo gets, leaving out one pixel in a thousand. */
async function brightest(file) {
	const { data, info } = await sharp(file).flatten({ background: '#000000' }).raw().toBuffer({ resolveWithObject: true });
	const all = [];
	for (let i = 0; i < data.length; i += info.channels) all.push(light([data[i], data[i + 1], data[i + 2]]));
	return all.sort((a, b) => a - b)[Math.floor(all.length * 0.999)];
}

test('the photo is behind the home page and no other', () => {
	assert.equal(files.length, 3, 'a wide photo, a tall one and the fan');
	assert.match(home, /<body[^>]*class="[^"]*on-board/);
	for (const name of ['projects/', 'about/', 'resume/', 'contact/']) assert.doesNotMatch(page(name), /data-board|on-board/, name);
});

test('the photo says nothing to a screen reader', () => {
	assert.match(board, /aria-hidden="true"/);
	for (const [img] of board.matchAll(/<img[^>]*>/g)) assert.match(img, / alt(=""|[ >])/);
});

test('the photo is small enough to open fast', () => {
	for (const file of files) assert.ok(statSync(file).size < 200_000, `${file} is ${statSync(file).size} bytes`);
});

test('white words can be read on the brightest part of the photo', async () => {
	for (const file of files) {
		const got = contrast(light(rgb(colors.text)), await brightest(file));
		assert.ok(got >= 4.5, `${file}: ${got.toFixed(2)}`);
	}
});

test('every ink can be read on the panel, even with the brightest part of the photo behind it', async () => {
	const share = Number(sheet.match(/\.on-board \{[^}]*--panel:\s*color-mix\(in srgb, var\(--bg\) (\d+)%, transparent\)/)?.[1]) / 100;
	assert.ok(share > 0.5 && share < 1, 'the photo still shows through');
	const peak = Math.max(...(await Promise.all(files.map(brightest))));
	const grey = 255 * (1.055 * peak ** (1 / 2.4) - 0.055);
	const behind = light(rgb(colors.bg).map((c) => c * share + grey * (1 - share)));
	for (const ink of ['text', 'secondary', 'muted', 'accent']) {
		const got = contrast(light(rgb(colors[ink])), behind);
		assert.ok(got >= 4.5, `${ink}: ${got.toFixed(2)}`);
	}
	assert.ok(contrast(light(rgb(colors['on-mark'])), light(rgb(colors.mark))) >= 4.5, 'words on a mark');
	assert.ok(contrast(light(rgb(colors['on-mark'])), light(rgb(colors['mark-lit']))) >= 4.5, 'words on a lit mark');
	assert.ok(contrast(light(rgb(colors['on-accent'])), light(rgb(colors.accent))) >= 4.5, 'words on the accent');
});

test('the fan turns, can be stopped, and stays still for people who ask for less motion', () => {
	const still = /@media\s*\(prefers-reduced-motion:\s*no-preference\)\s*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g;
	assert.match((css.match(still) ?? []).join(''), /animation:(?=[^;}]*spin)[^;}]*infinite/);
	assert.doesNotMatch(css.replace(still, ''), /animation:[^;}]*spin/);
	assert.match(home, /<button[^>]*data-fan[^>]*>\s*Stop the fan\s*<\/button>/);
});

test('the photo is named in the README', () => {
	assert.match(readFileSync('README.md', 'utf8'), /pexels\.com\/photo\/fan-and-mortarboard-of-computer-18296921/);
});
