/** A comparison the project reports, drawn as bars. Each figure must also appear in `result`, in the same form. */
export interface Measure {
	what: string;
	// The top of the scale. Bars start at zero.
	max: number;
	// `tested` marks the project's own result. The other rows are what it was held against.
	rows: { label: string; value: number; text: string; tested?: boolean }[];
	note?: string;
}

export interface Project {
	name: string;
	question: string;
	summary: string;
	result: string;
	// The result in a line or two. Both pages open the answer with it.
	finding: string;
	measure?: Measure;
	language: string;
	repo: string;
	// Links beside Code on the card, in this order.
	demos?: { label: string; url: string }[];
}

export const projects: Project[] = [
	{
		name: 'rcm-ai',
		question:
			'Can a small graph of codes and coverage policy triage Medicare medical-necessity denials better than an LLM reading the same policy?',
		summary:
			'A medical-necessity denial is a claim the payer rejected because it judged the service not medically necessary. In rcm-ai, a knowledge graph built from public ICD-10-CM and Medicare coverage files makes the decision. A language model reads the clinical note for evidence and drafts the appeal. A deterministic checker fails any appeal that cites a code or policy the graph did not establish.',
		result:
			'Not on accuracy. On 20 synthetic cases, the LLM-only baseline scored 19/20. The graph scored 16/20 on evidence the model extracted, and 17/20 in a later run. It never upheld a denial that should have been appealed, and it sent every miss to a human. Every step behind an appealable verdict names a source row. The case labels still need human review.',
		finding:
			"Not on accuracy: the graph scored 16/20 against the LLM-only baseline's 19/20. It never upheld a denial that should have been appealed.",
		measure: {
			what: 'Score on 20 synthetic cases',
			max: 20,
			rows: [
				{ label: 'LLM-only baseline', value: 19, text: '19/20' },
				{ label: 'Graph', value: 16, text: '16/20', tested: true },
			],
			note: 'The case labels still need human review.',
		},
		language: 'Python',
		repo: 'https://github.com/jagnyesh/rcm-ai',
		demos: [
			{ label: 'Live demo', url: 'https://rcm-ai-eight.vercel.app/' },
			{ label: 'Architecture explorer', url: 'https://jagnyesh.github.io/rcm-ai/architecture/rcm-ai-explorer.html' },
		],
	},
	{
		name: 'researchflow',
		question:
			'Can AI agents take over the coordination work in clinical research data requests and leave the technical decisions to the people who should make them?',
		summary:
			'Where I supported clinical research for two years, a data request took 2–4 weeks. Most of that wait was coordination, not technical work. ResearchFlow is a LangGraph workflow of AI agents over a FHIR server loaded with patients from Synthea, an open-source generator of synthetic patient records. FHIR is the current HL7 standard for exchanging health records. People make the technical decisions, such as the SQL and the phenotype definitions, at four review gates. A phenotype definition is the set of rules that decides which patients count as having a condition.',
		result:
			'On proof-of-concept runs against synthetic data, a request took 4–8 hours, and no SQL query ran until an informatician approved it. I have not measured turnaround on real requests. I projected a 73% cut in LLM cost, and the measured cut was 0%. I traced the gap to three bugs. One was in langchain-anthropic, which dropped the prompt-caching setting from plain-string system messages and raised no error.',
		finding: 'I projected a 73% cut in LLM cost, and the measured cut was 0%. I traced the gap to three bugs.',
		measure: {
			what: 'Cut in LLM cost',
			max: 100,
			rows: [
				{ label: 'Projected', value: 73, text: '73%' },
				{ label: 'Measured', value: 0, text: '0%', tested: true },
			],
		},
		language: 'Python',
		repo: 'https://github.com/jagnyesh/researchflow',
		demos: [{ label: 'Architecture', url: 'https://jagnyesh.github.io/researchflow/architecture.html' }],
	},
	{
		name: 'omop-kumo-bench',
		question:
			'Does a graph neural network trained on raw OMOP tables predict clinical events better than a tuned model with hand-built features?',
		summary:
			'OMOP is the OHDSI common data model, which stores EHR data from any site in the same tables. In omop-kumo-bench, a question such as "will this patient visit the ED within 90 days?" is one YAML file. The harness runs two models on the same rows, labels and patient-level split. LightGBM gets about 260 hand-built features and 40 tuning trials. Kumo Engine, a graph neural network, trains on the linked OMOP tables with no feature code. The data is the 100,000-patient Synthea OMOP release, and everything runs on a 4-core CPU.',
		result:
			'No. AUROC is the chance that a model ranks a patient who had the outcome above one who did not. LightGBM scored 0.957 and Kumo 0.952 on 30-day readmission. The gap is small, but its 95% interval excludes zero. On ED visits within 90 days, the scores were 0.814 and 0.809, a tie within the interval. The readmission scores are inflated: 97.6% of readmissions come from 1,168 patients whom Synthea readmits every 21 to 30 days. Kumo needed no feature code, but it was not more accurate.',
		finding: 'The tuned model with hand-built features matched or beat the graph neural network: AUROC 0.957 against 0.952 on readmission.',
		measure: {
			what: 'AUROC on 30-day readmission, synthetic patients',
			max: 1,
			rows: [
				{ label: 'LightGBM', value: 0.957, text: '0.957' },
				{ label: 'Kumo', value: 0.952, text: '0.952', tested: true },
			],
			note: 'The readmission scores are inflated: 97.6% of readmissions come from 1,168 patients.',
		},
		language: 'Python',
		repo: 'https://github.com/jagnyesh/omop-kumo-bench',
	},
	{
		name: 'field-guide',
		question: 'What did the coding agent do while you were not watching?',
		summary:
			"field-guide is a Claude Code plugin for developers new to agent-assisted coding. It shows what is in the agent's context and each step of the tool loop. It also shows whether the tests passed after the last edit and what a compaction kept. A compaction is the summary Claude Code writes in place of earlier messages when the conversation fills the context window. The plugin only watches. It never blocks or rewrites a tool call, never calls a model, and never shows its findings to the model.",
		result:
			'It flags an edit that no test or check ran after. It also flags a test run that ended with new failures, and a test the agent edited until it passed.',
		finding: 'It flags an edit that no test or check ran after, and a test the agent edited until it passed.',
		language: 'TypeScript',
		repo: 'https://github.com/jagnyesh/field-guide',
	},
	{
		name: 'merge-works',
		question: 'What does merging a pull request mean when several AI agents work in parallel?',
		summary:
			"merge-works is an interactive drawing of a machine. Each part is one step of the workflow: branches, CI, review, rebase, and merge. Add parallel lanes and watch the review queue grow faster than one reviewer can clear it. Each step maps to a stage of Anthropic's AI-Native SDLC Playbook. The README adds safety rules for regulated engineering. For example, a person, not an agent, merges any change that touches PHI. The drawing runs in the browser as one self-contained file, with no build step and no network calls.",
		result:
			'In the simulation, at four or five lanes, the time a change takes to pass CI stays flat. The time from passing CI to merge climbs, because changes wait for the one reviewer. That reviewer sets the limit on parallel work.',
		finding:
			'In the simulation, at four or five lanes, changes wait for the one reviewer. That reviewer sets the limit on parallel work.',
		language: 'HTML',
		repo: 'https://github.com/jagnyesh/merge-works',
		demos: [{ label: 'Live', url: 'https://jagnyesh.github.io/merge-works/' }],
	},
];
