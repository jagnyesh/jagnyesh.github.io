export interface Work {
	// What came of it, as a full sentence. It is the heading.
	outcome: string;
	how: string;
	// The title and the dates are the ones on the résumé, and every figure here is in that role's lines there.
	role: string;
	dates: string;
}

export const work: Work[] = [
	{
		outcome: '500+ providers adopted a new product within 3 months',
		how: 'I led a cross-functional team that took 2 MVPs from concept to launch. This was one of them.',
		role: 'Senior Systems Analysis Consultant',
		dates: 'April 2021 – December 2021',
	},
	{
		outcome: 'Prior authorization turnaround fell from 2 days to hours',
		how: 'I designed the real-time flow of data between clinics and labs.',
		role: 'Senior Systems Analysis Consultant',
		dates: 'April 2021 – December 2021',
	},
	{
		outcome: 'QA caught 75% more defects before they reached production',
		how: "I redesigned the team's QA process. I also owned the backlog, sprint planning and user stories for a cross-functional team.",
		role: 'Senior Business Data Analyst',
		dates: 'January 2022 – August 2023',
	},
	{
		outcome: '50M+ members got real-time access to their own health data',
		how: 'I led development of the Patient Access APIs, which were among the first in the US to earn ONC certification for USCDI v1. I also set the mapping standards that 8 business units adopted.',
		role: 'Senior Business Analyst, Product Management',
		dates: 'October 2020 – April 2021',
	},
];
