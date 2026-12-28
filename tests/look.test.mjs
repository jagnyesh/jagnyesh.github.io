// Guards the site's look and its words. Run `npm run build` first: most of these read the built pages.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { projects } from '../src/data/projects.ts';
import * as resume from '../src/data/resume.ts';
import { work } from '../src/data/work.ts';

const files = (dir, ext) =>
	readdirSync(dir).flatMap((name) => {
		const path = join(dir, name);
		return statSync(path).isDirectory() ? files(path, ext) : path.endsWith(ext) ? [path] : [];
	});
const page = (name) => readFileSync(join('dist', name, 'index.html'), 'utf8');
const decode = (html) =>
	html
		.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ')
		.replace(/<[^>]+>/g, '')
		.replace(/&#39;/g, "'")
		.replace(/&quot;/g, '"')
		.replace(/&lt;/g, '<')
		.replace(/&gt;/g, '>')
		.replace(/&amp;/g, '&')
		.replace(/\s+/g, ' ');
// MappingFigure is not used on any page, so it is left out.
const sources = [...files('src', '.astro'), ...files('src', '.css')].filter((path) => !path.includes('MappingFigure'));
const css = sources
	.map((path) => {
		const text = readFileSync(path, 'utf8');
		return path.endsWith('.css') ? text : [...text.matchAll(/<style>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');
	})
	.join('\n')
	.replace(/\/\*[\s\S]*?\*\//g, '');

test('every word and link in the project data reaches the projects page', () => {
	const html = page('projects');
	const text = decode(html);
	for (const p of projects) {
		for (const words of [p.name, p.question, p.finding, p.summary, p.result]) assert.ok(text.includes(words), words);
		for (const url of [p.repo, ...(p.demos ?? []).map((d) => d.url)]) assert.ok(html.includes(`href="${url}"`), url);
	}
});

test('the home page gives each project its question, its finding and its links', () => {
	const html = page('');
	const text = decode(html);
	for (const p of projects) {
		for (const words of [p.name, p.question, p.finding]) assert.ok(text.includes(words), words);
		for (const url of [p.repo, ...(p.demos ?? []).map((d) => d.url)]) assert.ok(html.includes(`href="${url}"`), url);
	}
});

test('the home page leads with product work, ahead of the projects', () => {
	const html = page('');
	const text = decode(html);
	assert.doesNotMatch(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1], /FHIR|OMOP|HL7/, 'the headline is for people outside informatics');
	assert.ok(!html.includes('data-life'), 'the patient record is on the projects page');
	assert.ok(work.length >= 3);
	for (const item of work) {
		for (const words of [item.outcome, item.how, item.role]) assert.ok(text.includes(words), words);
		assert.ok(text.indexOf(item.outcome) < text.indexOf(projects[0].question), 'work comes before projects');
	}
});

test('every figure in the work on the home page is in that role on the résumé', () => {
	for (const item of work) {
		const source = resume.experience.find((role) => role.dates === item.dates && role.org.startsWith('Optum'));
		assert.ok(source, item.role);
		assert.equal(item.role, source.title);
		const bullets = source.bullets.join(' ');
		for (const figure of `${item.outcome} ${item.how}`.match(/\d[\d,]*[%+BM]*/g) ?? []) {
			// A whole number, so that 2 does not pass on the strength of $2M.
			const whole = new RegExp(`(?<![\\d.$])${figure.replace('+', '\\+')}(?![\\d.%+BM])`);
			assert.match(bullets, whole, `${figure} in ${item.outcome}`);
		}
	}
});

test('every line in the résumé data reaches the résumé page', () => {
	const text = decode(page('resume'));
	assert.ok(text.includes(resume.summary));
	for (const role of resume.experience) {
		for (const words of [role.title, role.org, role.unit ?? '', role.location ?? '', role.dates, ...role.bullets]) assert.ok(text.includes(words), words);
	}
	for (const skill of resume.skills) assert.ok(text.includes(skill.label) && text.includes(skill.items), skill.label);
	for (const entry of resume.education) assert.ok(text.includes(`${entry.degree}, ${entry.school}`), entry.degree);
	for (const cert of resume.certifications) assert.ok(text.includes(cert), cert);
});

test('projects say what happened in words, not in scores from synthetic data', () => {
	for (const p of projects) {
		for (const words of [p.finding, p.result]) assert.doesNotMatch(words, /\d+\/\d+|\d+(\.\d+)?%|\b0\.\d{2,}|\b\d[\d,]* patients|\d+ hours|AUROC/, `${p.name}: ${words}`);
		assert.ok(!p.result.includes(p.finding), `${p.name}: the result adds to the finding`);
	}
	// The home page shows the finding alone, so the finding itself says what it was tested on.
	for (const name of ['rcm-ai', 'researchflow', 'omop-kumo-bench', 'merge-works']) {
		assert.match(projects.find((p) => p.name === name).finding, /synthetic|simulation/i, name);
	}
	for (const name of ['', 'projects']) assert.doesNotMatch(page(name), /class="bar/, 'result bars');
});

test('the About page leaves the work history to the résumé', () => {
	const text = decode(page('about'));
	for (const role of resume.experience) {
		assert.ok(!text.includes(role.dates), role.dates);
		// The introduction names the CDC. Every other employer is left to the résumé.
		for (const org of [...role.org.split(/\/|, /), role.unit ?? role.org]) assert.ok(org === 'CDC' || !text.includes(org), org);
	}
	assert.ok(page('about').includes('href="/resume/"'));
});

test('no decoration that carries no information', () => {
	assert.doesNotMatch(css, /text-transform:\s*uppercase/, 'all-caps labels');
	assert.doesNotMatch(css, /content:\s*'[|·•]'/, 'separator characters');
	assert.doesNotMatch(css, /border-left:/, 'side stripes');
	assert.doesNotMatch(css, /mask-image/, 'fades');
	assert.doesNotMatch(css, /\.(halo|ripple)\b/, 'halos and pulses');
	for (const [, value] of css.matchAll(/box-shadow:\s*([^;]+);/g)) {
		assert.match(value, /^(none|inset 0 0 0 [\d.]+(px|rem) )/, `soft shadow: ${value}`);
	}
	// The slider fills its track with a hard-stopped gradient. That is the only one.
	for (const [, value] of css.matchAll(/(?:linear|radial)-gradient\(([^;]+);/g)) assert.match(value, /--progress/);
});

test('no page joins links or facts with separator characters', () => {
	for (const file of files('dist', '.html')) {
		const body = readFileSync(file, 'utf8').split('<body')[1];
		assert.doesNotMatch(decode(`<body${body}`), / [·|•] /, file);
	}
});

test('monospace is kept for code', () => {
	const rules = [...css.matchAll(/([^{}]+)\{([^{}]*font-family:\s*var\(--font-mono\)[^{}]*)\}/g)].map((m) => m[1].trim());
	assert.deepEqual(rules, ['code,\nkbd,\npre']);
});

test('projects and posts each use one component on every page', () => {
	const uses = (name) => files('src/pages', '.astro').filter((path) => readFileSync(path, 'utf8').includes(`<${name}`));
	assert.equal(uses('ProjectCard').length, 2);
	assert.equal(uses('PostCard').length, 2);
	assert.doesNotMatch(css, /\.(lead|compact|card-grid)\b/, 'one-off card styles');
});

const luminance = (hex) => {
	const [r, g, b] = [1, 3, 5]
		.map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255)
		.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
	const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
	return (hi + 0.05) / (lo + 0.05);
};
test('text stays readable on the white page', () => {
	const sheet = readFileSync('src/styles/global.css', 'utf8');
	const block = sheet.match(/:root \{([\s\S]*?)\n\}/)[1];
	const t = Object.fromEntries([...block.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6});/g)].map((m) => [m[1], m[2]]));
	for (const ink of ['text', 'secondary', 'muted']) {
		assert.ok(contrast(t[ink], t.bg) >= 4.5, `${ink} on bg is ${contrast(t[ink], t.bg).toFixed(2)}`);
	}
	assert.ok(contrast(t.accent, t.bg) >= 7, 'headings and buttons in the accent color');
	assert.ok(contrast(t['on-mark'], t.mark) >= 7, 'text on the mark color');
	assert.ok(contrast(t['alert-mark'], t.mark) >= 3, 'a condition on the mark color');
});

test('the site is white day and night', () => {
	assert.match(css, /color-scheme: only light;/);
	assert.doesNotMatch(css, /prefers-color-scheme|--shiki-dark/);
	assert.doesNotMatch(readFileSync('astro.config.mjs', 'utf8'), /github-dark/);
	for (const file of [...files('dist', '.css'), ...files('dist', '.html'), ...files('dist', '.svg')]) {
		assert.doesNotMatch(readFileSync(file, 'utf8'), /prefers-color-scheme/, file);
	}
});

test('the figure opens with its condition marks on, as its legend says', () => {
	const marks = [...page('projects').matchAll(/<g class="(site(?: [^"]*)?)"/g)].map((m) => m[1].split(' '));
	assert.ok(marks.length > 0);
	for (const names of marks) assert.ok(names.includes('on'), names.join(' '));
});

test('a hovered link always gets dark text on the marker', () => {
	assert.match(css, /a:hover \{[^}]*background: var\(--mark\);[^}]*color: var\(--on-mark\);/);
	// A plain color on links inside a class would outrank a:hover.
	assert.doesNotMatch(css, /\.[\w-]+ a \{[^}]*[^-]color:/);
});
