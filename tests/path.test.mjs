// Guards the career diagram on the home page. Run `npm run build` first: these read the built page.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { lanes, stages } from '../src/data/path.ts';
import { work } from '../src/data/work.ts';
import { at, edges, signal } from '../src/lib/timing.ts';

const html = readFileSync('dist/index.html', 'utf8');
const words = (part) =>
	part
		.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ')
		.replace(/<[^>]+>/g, ' ')
		.replace(/&#39;/g, "'")
		.replace(/&quot;/g, '"')
		.replace(/&amp;/g, '&')
		.replace(/\s+/g, ' ');
const figure = html.match(/<figure[^>]*data-path[^>]*>[\s\S]*?<\/figure>/)?.[0] ?? '';
const drawing = (name) => figure.match(new RegExp(`<svg[^>]*data-drawing="${name}"[^>]*>[\\s\\S]*?</svg>`))?.[0] ?? '';
const panels = [...figure.matchAll(/<div[^>]*data-panel="(\d)"[^>]*>([\s\S]*?)<\/div>/g)];

test('the stages, their years and their order are the ones J gave', () => {
	assert.deepEqual(
		stages.map((s) => [s.lines.join(' '), s.year]),
		[
			['P2P networks, file sharing and building computers', 'Early 90s'],
			['B.E. Electronics and Telecom', '2009'],
			['Marketing/Finance @ Aditya Birla Finance, Reliance Jio', '2014'],
			['M.S. Industrial Engineering', '2017'],
			['UnitedHealth Group', '2019'],
			['Clinical Informatics at UIC, Tufts Medicine', '2023'],
			['Building with agents', '2026'],
		],
	);
	assert.deepEqual(
		lanes.find((l) => l.name === 'Code').labels.map((l) => l.text),
		['C, C++, Java', 'R and Python', 'SQL and SAS', 'Python', 'Agentic-AI-DLC'],
	);
});

test('each line is high in the years it should be', () => {
	assert.deepEqual(Object.fromEntries(lanes.map((l) => [l.name, l.on])), {
		Hardware: [[0, 2], [6, 7]],
		Code: [[0.6, 1.3], [3, 7]],
		Data: [[2.25, 7]],
		Product: [[2.5, 3], [4, 7]],
	});
});

test('a line runs high while the work is on and low while it is off', () => {
	const marks = edges(0, 100, 4);
	assert.equal(at(marks, 2.5), 250);
	const track = { marks, low: 50, high: 20, slope: 10 };
	assert.equal(signal([[1, 2]], track).line, 'M0 50L100 50L110 20L200 20L210 50L400 50');
	assert.equal(signal([[0, 1], [3, 4]], track).line, 'M0 20L100 20L110 50L300 50L310 20L400 20', 'high at both ends');
	assert.equal(signal([[1, 2]], track).fill, 'M100 50L110 20L200 20L210 50Z');
	assert.equal(signal([[1, 2]], { ...track, standing: true }).line, 'M50 0L50 100L20 110L20 200L50 210L50 400', 'standing up');
});

test('each button lies over its own stage', () => {
	const size = (name) => drawing(name).match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/).slice(1).map(Number);
	const places = (name, prop) => {
		const part = figure.slice(figure.indexOf(`data-drawing="${name}"`)).split('</svg>')[1];
		return [...part.matchAll(new RegExp(`data-stage="\\d"[^>]*style="[^"]*?${prop}:\\s*([\\d.]+)%`, 'g'))].slice(0, stages.length).map((m) => Number(m[1]) / 100);
	};
	const near = (got, want, what) => assert.ok(Math.abs(got - want) < 0.5, `${what}: ${got} is not ${want}`);
	const boxes = [...drawing('wide').matchAll(/class="bus[^"]*"[^>]* d="M([\d.]+) /g)].map((m) => Number(m[1]));
	const rows = [...drawing('tall').matchAll(/<line class="tick"[^>]* y1="([\d.]+)"/g)].map((m) => Number(m[1]));
	assert.equal(places('wide', 'left').length, stages.length);
	assert.equal(places('tall', 'top').length, stages.length);
	places('wide', 'left').forEach((left, i) => near(left * size('wide')[0], boxes[i], `box ${i}`));
	places('tall', 'top').forEach((top, i) => near(top * size('tall')[1], rows[i], `row ${i}`));
});

test('the diagram sits between the headline and the introduction', () => {
	const at = [html.indexOf('</h1>'), html.indexOf(figure), html.indexOf('See my work'), html.indexOf('id="work"')];
	assert.ok(figure);
	assert.deepEqual([...at].sort((a, b) => a - b), at);
});

test('both drawings carry every stage, lane, label and year', () => {
	for (const name of ['wide', 'tall']) {
		const text = words(drawing(name));
		for (const stage of stages) for (const line of [...stage.lines, stage.year]) assert.ok(text.includes(line), `${name}: ${line}`);
		for (const lane of lanes) {
			assert.ok(text.includes(lane.name), `${name}: ${lane.name}`);
			for (const label of lane.labels ?? []) {
				const shown = name === 'tall' ? (label.short ?? label.text) : label.text;
				assert.ok(text.includes(shown), `${name}: ${shown}`);
			}
		}
	}
	for (const lane of lanes.filter((l) => l.cause)) assert.ok(words(figure).includes(lane.cause.text), lane.cause.text);
});

test('the stage boxes are all the same width', () => {
	const box = /class="bus[^"]*"[^>]* d="M([\d.]+) [\d.]+L[\d.]+ [\d.]+H[\d.]+L([\d.]+) /g;
	const widths = [...drawing('wide').matchAll(box)].map((m) => m[2] - m[1]);
	assert.equal(widths.length, stages.length);
	// The last box stops a little short, so its outline stays inside the drawing.
	assert.ok(Math.max(...widths) - Math.min(...widths) <= 2, widths.join(' '));
});

test('each stage has a button in each drawing that opens its own panel', () => {
	assert.equal(panels.length, stages.length);
	for (const [i, stage] of stages.entries()) {
		const buttons = [...figure.matchAll(/<button([^>]*)>([\s\S]*?)<\/button>/g)].filter((m) => m[1].includes(`data-stage="${i}"`));
		assert.equal(buttons.length, 2, stage.name);
		for (const [, attributes, label] of buttons) {
			assert.match(attributes, /type="button"/);
			assert.match(attributes, /aria-expanded="false"/);
			// A button does not stretch between top and bottom, so it needs a height to cover its stage.
			assert.match(attributes, /style="[^"]*height:\s*[\d.]+%/);
			assert.match(attributes, new RegExp(`aria-controls="stage-${i}"`));
			// The name a screen reader says starts with the words on the drawing.
			assert.ok(words(label).trim().startsWith(stage.lines.join(' ')), stage.name);
		}
		assert.match(panels[i][0], new RegExp(`id="stage-${i}"`));
		assert.match(panels[i][0].split('>')[0], / hidden/, 'panels start closed');
		const text = words(panels[i][2]);
		for (const line of [stage.name, stage.year, ...stage.story, ...(stage.points ?? []), ...(stage.close ?? [])]) assert.ok(text.includes(line), line);
	}
});

test('the UnitedHealth Group panel lists the same results as the section below it', () => {
	const panel = panels[stages.findIndex((s) => s.name === 'UnitedHealth Group')][2];
	for (const item of work) assert.ok(words(panel).includes(item.outcome), item.outcome);
	assert.match(panel, /href="#work"/);
});

test('the diagram can be read without the drawing and without the script', () => {
	for (const name of ['wide', 'tall']) assert.match(drawing(name), /aria-hidden="true"/);
	for (const lane of lanes) assert.ok(words(figure).includes(lane.words), lane.words);
	assert.match(html, /<noscript>\s*<style>[^<]*\[data-panel\]\[hidden\][^<]*display:\s*block/);
});

test('every stage has a lit copy in both drawings, cut to its own place', () => {
	const near = (got, want, what) => assert.ok(Math.abs(got - want) < 3, `${what}: ${got} is not ${want}`);
	const boxes = [...drawing('wide').matchAll(/class="bus[^"]*"[^>]* d="M([\d.]+) /g)].map((m) => Number(m[1]));
	const rows = [...drawing('tall').matchAll(/<line class="tick"[^>]* y1="([\d.]+)"/g)].map((m) => Number(m[1]));
	for (const [name, prop, places] of [['wide', 'x', boxes], ['tall', 'y', rows]]) {
		const art = drawing(name);
		for (const i of stages.keys()) {
			const cut = art.match(new RegExp(`<clipPath id="${name}-${i}"[^>]*>\\s*<rect([^>]*)>`))?.[1] ?? '';
			near(Number(cut.match(new RegExp(` ${prop}="([-\\d.]+)"`))?.[1]), places[i], `${name} ${i}`);
			const lit = art.match(new RegExp(`<g[^>]*data-lit="${i}"[^>]*>[\\s\\S]*?</g>`))?.[0] ?? '';
			assert.match(lit, new RegExp(`<use[^>]*clip-path="url\\(#${name}-${i}\\)"`), `${name} ${i}`);
			for (const [, id] of lit.matchAll(/href="#([^"]+)"/g)) assert.ok(art.includes(`id="${id}"`), `${name} ${i}: ${id}`);
		}
	}
});

test('what turned a lane on lights up with the stage it points at', () => {
	for (const lane of lanes.filter((l) => l.cause)) {
		const lit = drawing('wide').match(new RegExp(`<g[^>]*data-lit="${Math.floor(lane.cause.at)}"[^>]*>[\\s\\S]*?</g>`))?.[0] ?? '';
		const id = lit.match(/href="#(wide-cause-[^"]+)"/)?.[1];
		assert.ok(id, lane.cause.text);
		const from = drawing('wide').indexOf(`id="${id}"`);
		assert.ok(drawing('wide').slice(from, from + 600).includes(lane.cause.text), lane.cause.text);
	}
});

test('the lane names stay dark while the rest steps back', () => {
	for (const name of ['wide', 'tall']) {
		const names = drawing(name).match(/<g[^>]*data-names[^>]*>([\s\S]*?)<\/g>/)?.[1] ?? '';
		assert.deepEqual([...names.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1].trim()), lanes.map((l) => l.name));
	}
});

test('the diagram moves only for people who have not asked for less motion', () => {
	const css = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map((m) => readFileSync(`dist${m[1]}`, 'utf8')).join('\n')
		+ [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');
	const block = /@media\s*\(prefers-reduced-motion:\s*no-preference\)\s*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g;
	const allowed = (css.match(block) ?? []).join('\n');
	const moves = (text) => (text.match(/animation:[^;}]*(?:flow|draw|settle)/g) ?? []).length;
	assert.ok(moves(allowed) >= 3, 'the signal runs, and the lines draw themselves');
	assert.equal(moves(css.replace(block, '')), 0);
});
