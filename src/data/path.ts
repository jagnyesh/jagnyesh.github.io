// The career diagram on the home page. The stages, their names, their years and the labels are J's own words.

export interface Stage {
	/** The words in the stage's box, one string for each line. */
	lines: string[];
	year: string;
	/** The heading of the panel that opens when the stage is picked. */
	name: string;
	story: string[];
	points?: string[];
	close?: string[];
	link?: { text: string; url: string };
}

/** Places on a lane are counted in stages: 2.5 is halfway through the third. The drawing is not to scale. */
export interface Lane {
	name: string;
	on: [from: number, to: number][];
	labels?: { from: number; to: number; text: string; short?: string }[];
	/** What turned the lane on, with an arrow to that point. */
	cause?: { at: number; text: string };
	/** The same lane in a sentence, for people who do not see the drawing. */
	words: string;
}

export const stages: Stage[] = [
	{
		lines: ['P2P networks,', 'file sharing and', 'building computers'],
		year: 'Early 90s',
		name: 'Operating systems, P2P networks and file sharing, computer hardware assembly',
		story: [
			'My uncles studied computer science, and I watched them take computers apart. I went from DOS to Windows 95, XP and Vista, and by then I was burning my own install discs and putting computers together.',
			'From 2006 I learned C, C++ and Java: object-oriented ideas, mostly theory and small programs.',
		],
	},
	{
		lines: ['B.E. Electronics', 'and Telecom'],
		year: '2009',
		name: 'B.E. Electronics and Telecommunications',
		story: [
			'Signals, radio circuits, digital logic and circuit boards. Microprocessors were the part I liked most. After the first year I stopped coding.',
			'My final-year project was a smart cane, an add-on for the white stick that helps visually impaired people find their way.',
		],
	},
	{
		lines: ['Marketing/Finance @', 'Aditya Birla Finance,', 'Reliance Jio'],
		year: '2014',
		name: 'Marketing/Finance @ Aditya Birla Finance, Reliance Jio',
		story: ['Four jobs in Mumbai in three years.'],
		points: [
			'2014 to 2015, Tech by the Bay: social media campaigns and search for a digital marketing startup.',
			'2015 to 2016, Honeycomb Relationship Management Services: loyalty and rewards programs for car and consumer goods companies, with sales analysis in Power BI.',
			'2016 to 2017, Aditya Birla Finance: a mix of sales, data analysis and product work on digital business loans. I sold loans, built models that predict defaults, and tested the online application. My manager became my mentor and introduced me to product management.',
			'2017, Reliance Jio: SQL reports that reconciled mobile payments.',
		],
	},
	{
		lines: ['M.S. Industrial', 'Engineering'],
		year: '2017',
		name: 'M.S. Industrial Engineering',
		story: [
			'At the University of South Florida I came back to code, in R and Python, for data science and analytics courses.',
		],
	},
	{
		// The panel also lists the results in work.ts.
		lines: ['UnitedHealth', 'Group'],
		year: '2019',
		name: 'UnitedHealth Group',
		story: [
			'I started with SQL and SAS, automating work at OptumRx. Agile product work and software development here shaped me the most.',
		],
	},
	{
		lines: ['Clinical Informatics', 'at UIC,', 'Tufts Medicine'],
		year: '2023',
		name: 'Clinical Informatics at UIC, Tufts Medicine',
		story: [
			"At the University of Illinois Chicago I led a data pipeline that cut the wait for research data from 2 weeks to hours. At Tufts Medicine I lead my team's evaluation of AI tools.",
			'I picked Python up again in 2023, with open source and frontier coding assistants, to build data pipelines and agentic AI workflows.',
		],
	},
	{
		lines: ['Building', 'with agents'],
		year: '2026',
		name: 'Building with agents',
		story: [
			"I'm working out an agentic AI development life cycle (Agentic-AI-DLC): a way to build with AI agents and still ship products I can verify. In my ResearchFlow project it works like this:",
		],
		points: [
			'Risk sets the process. A documentation fix needs only a short note. A change to patient privacy or cohort logic needs a design and a written decision before any code.',
			'Tests come first and stay locked, so an agent may not change a test to make its code pass.',
			'An agent that did not write the code reviews it and gives one verdict.',
			'Every change arrives with its test evidence, and I make the final call on anything that changes how the product behaves.',
		],
		close: [
			"What I've learned: the limit is how much one person can review well, and faster models don't change that. The same agents help me write the plans for hardware again.",
		],
		link: {
			text: 'Read the full workflow',
			url: 'https://github.com/jagnyesh/researchflow/blob/main/docs/DAILY_DEV_WORKFLOW.md',
		},
	},
];

export const lanes: Lane[] = [
	{
		name: 'Hardware',
		on: [
			[0, 2],
			[6, 7],
		],
		labels: [
			{ from: 0, to: 1, text: 'DOS, 95, XP, Vista', short: '95, XP, Vista' },
			{ from: 1, to: 2, text: 'Smart cane' },
		],
		cause: { at: 6, text: 'AI agents brought hardware back' },
		words: 'Hardware is on until 2014, with DOS, Windows 95, XP and Vista and then a smart cane, and on again from 2026.',
	},
	{
		name: 'Code',
		on: [
			[0.6, 1.3],
			[3, 7],
		],
		labels: [
			{ from: 0.6, to: 1.3, text: 'C, C++, Java' },
			{ from: 3, to: 4, text: 'R and Python', short: 'R, Python' },
			{ from: 4, to: 5, text: 'SQL and SAS', short: 'SQL, SAS' },
			{ from: 5, to: 6, text: 'Python' },
			{ from: 6, to: 7, text: 'Agentic-AI-DLC' },
		],
		words:
			'Code is on from 2006 through the first year of the B.E., with C, C++ and Java. It is on again from 2017 with R and Python, from 2019 with SQL and SAS, from 2023 with Python, and from 2026 with an agentic AI development life cycle.',
	},
	{ name: 'Data', on: [[2.25, 7]], words: 'Data is on from 2015.' },
	{
		name: 'Product',
		on: [
			[2.5, 3],
			[4, 7],
		],
		cause: { at: 2.5, text: 'A mentor brought me into product' },
		words: 'Product is on from the lending job until 2017, and on again from 2019.',
	},
];
