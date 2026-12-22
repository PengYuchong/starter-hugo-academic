# Yuchong Peng · Academic website

This branch contains the static English website for Yuchong Peng at Lehigh University. The original Hugo source is on `main`. Keep the two branches independent.

## Publishing

Use the root of `gh-pages` as the branch source in GitHub Pages. No server, build service, API keys or third-party scripts are required. Opening `index.html` locally also works.

## Updating papers

Edit `papers.json` in newest-first order. Use complete author names in publication order. For a journal, include the volume and the issue if applicable. Set `pdf` only for a publicly accessible copy. Without a PDF the site displays a link to request a copy by email. Use `llc`, `wireless` or `dc` for the research area.

Run `node build.mjs` from this directory with Node.js 18 or later. No dependencies are needed. Review and commit the updated JSON, HTML and BibTeX files together. The builder updates the publication list and structured data in the existing HTML, preserving the surrounding biography, illustration and styles.

The illustration is schematic. Its dimensions and number of turns are illustrative. Paper links point to external providers. The site does not redistribute the linked manuscripts.
