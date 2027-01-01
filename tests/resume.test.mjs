// Guards facts on the résumé page. Run `npm run build` first: these read the built page.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const text = readFileSync(join('dist', 'resume', 'index.html'), 'utf8')
	.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ')
	.replace(/<[^>]+>/g, ' ')
	.replace(/&amp;/g, '&')
	.replace(/\s+/g, ' ');

test('the Tufts Medicine role has its official title and start month', () => {
	assert.match(text, /Clinical & Translational Research Innovation Analyst III Tufts Medicine/);
	assert.match(text, /August 2026 – Present/);
	assert.doesNotMatch(text, /Software Product Development Analyst|September 2026/);
});

test('the University of Illinois Chicago role ends in November 2025', () => {
	assert.match(text, /August 2023 – November 2025/);
	assert.doesNotMatch(text, /December 2025/);
});

test('the lending job is described as a mix of sales, data and product work', () => {
	assert.match(text, /Worked across sales, data analysis and product on digital business loans\./);
	assert.match(text, /improved default prediction by 4%/);
	assert.match(text, /cut drop-offs in the online application by up to 14%/);
	assert.doesNotMatch(text, /Led a digital lending product|customer acquisition costs|\$10M\+|100K\+|Mentored/);
});
