# jagnyesh.github.io

The source for [jagnyesh.github.io](https://jagnyesh.github.io), my personal site: projects, posts, résumé, and contact details. It is an [Astro](https://astro.build) static site. GitHub Actions builds it and deploys it to GitHub Pages on every push to `main`.

## Run it locally

You need Node.js 22.23.4 or later.

```bash
npm ci
npm run dev
```

The dev server prints its address, usually `http://localhost:4321`. Drafts show under `npm run dev` and never ship in a build.

## Write a post

Add a Markdown file to `src/content/posts/`. The file name becomes the URL, so `src/content/posts/why-fhir.md` publishes at `/posts/why-fhir/`.

```markdown
---
title: Why FHIR mapping standards exist
description: One sentence for the post list, the home page card, and the RSS feed.
pubDate: 2026-11-07
featured: false
draft: true
---

The post body, in Markdown.
```

Set `featured: true` to put the post in the **Start here** list on the home page. Set `draft: false` when the post is ready. The **Posts** link in the header and the post sections on the home page appear once at least one post is published.

## Edit the other pages

- `src/data/path.ts` holds the career diagram on the home page: the stages, the lanes, and what each stage says when it is picked.
- `src/data/work.ts` holds the results from UnitedHealth Group on the home page. Every figure in it comes from the résumé.
- `src/data/projects.ts` holds the projects on the home page and the projects page.
- `src/data/resume.ts` holds the résumé. It is transcribed from the résumé document, without the phone number. Change both when either one changes.
- `src/consts.ts` holds the site title, the description, and the contact links.

## Checks

The deploy workflow runs the first three on every push and pull request. A failure stops the deploy. Run `npm test` yourself after a build.

| Command | What it checks |
|---|---|
| `npm run check` | Types in `.astro` and `.ts` files, and post front matter against the schema in `src/content.config.ts` |
| `npm run build` | Builds the site into `dist/` |
| `npm run check:links` | Fails when a built page links to a local path that the build did not produce. It does not fetch external links. |
| `npm test` | That the pages still carry every project and résumé line, and the rules of the look below |

## The look

- **Career diagram:** the home page opens with my work drawn as a timing diagram, the way a microprocessor course draws signals. Each box is a stage, and each line is high while that work was on. `src/lib/timing.ts` holds the sums and `src/components/CareerDiagram.astro` draws it twice, lying down for wide screens and standing up for phones. A stage lights up under the pointer, in focus or open, and the signal runs through it. Nothing moves for people who ask for reduced motion. The menu is drawn the same way: high around the page you are on.
- **Open PC:** the home page lies over a [photo by Atman Bouba on Pexels](https://www.pexels.com/photo/fan-and-mortarboard-of-computer-18296921/), free to use under the [Pexels license](https://www.pexels.com/license/). `src/components/Board.astro` holds it still while the page scrolls over it. The photo is cropped, turned on its side for wide screens and darkened until white words can be read on its brightest part. The fan is a cut-out that turns, with the blade that is missing in the photo drawn back in. It stays still for people who ask for reduced motion, and a button stops it. The other pages stay white.
- **Color:** dark ink on white with one strong blue, for the lines of the diagram, what came of the work, the main button and the menu. It is the same day and night; there is no dark mode. The pale blue marks work that was on, the patient, the entry on show, the page you are on and a link under the pointer. The red marks a condition in the patient's record and nothing else.
- **Type:** [Anek Latin](https://github.com/EkType/Anek), by Ek Type in Mumbai, under the SIL Open Font License in `src/assets/fonts/OFL.txt`. Code and FHIR JSON use IBM Plex Mono.
- **Layout:** one row, `.split` in `src/styles/global.css`, with what a thing is on the left and what there is to say about it on the right.
- **Results:** in words. The projects are prototypes on synthetic data, so the site gives no scores for them.
