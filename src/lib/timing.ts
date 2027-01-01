// The geometry of the career diagram, drawn the way a microprocessor course draws signals: a line is high while that
// work is on, and it slopes where it switches. One set of sums draws it lying down and standing up.
import type { Lane } from '../data/path';

/** The edges of `count` stages of `size` each, starting at `start`. */
export const edges = (start: number, size: number, count: number) =>
	Array.from({ length: count + 1 }, (_, i) => start + i * size);

/** Where a place on a lane falls between those edges. 2.5 is halfway through the third stage. */
export function at(marks: number[], place: number) {
	const i = Math.min(Math.floor(place), marks.length - 2);
	return marks[i]! + (place - i) * (marks[i + 1]! - marks[i]!);
}

interface Track {
	marks: number[];
	/** Across the lane: where the line runs when the work is off, and when it is on. */
	low: number;
	high: number;
	/** How far the line travels along the lane while it switches. */
	slope: number;
	/** Trimmed off the far end, so the last outline stays inside the drawing. */
	trim?: number;
	standing?: boolean;
}

/** One lane as two paths: the line itself, and the fill under it while it is high. */
export function signal(on: Lane['on'], { marks, low, high, slope, trim = 0, standing = false }: Track) {
	const last = marks.length - 1;
	const along = (place: number) => at(marks, place) - (place === last ? trim : 0);
	const point = (a: number, b: number) => (standing ? `${b} ${a}` : `${a} ${b}`);
	const line = [point(along(0), on[0]![0] === 0 ? high : low)];
	let fill = '';
	for (const [from, to] of on) {
		const rise = from === 0 ? 0 : slope;
		const fall = to === last ? 0 : slope;
		if (rise) line.push(point(along(from), low), point(along(from) + rise, high));
		line.push(point(along(to), high));
		if (fall) line.push(point(along(to) + fall, low));
		fill += `M${[point(along(from), low), point(along(from) + rise, high), point(along(to), high), point(along(to) + fall, low)].join('L')}Z`;
	}
	if (on.at(-1)![1] < last) line.push(point(along(last), low));
	return { line: `M${line.join('L')}`, fill };
}

/** The places where one label gives way to the next with no gap between them. */
export const joins = (labels: Lane['labels'] = []) =>
	labels.filter((label, i) => labels[i - 1]?.to === label.from).map((label) => label.from);
