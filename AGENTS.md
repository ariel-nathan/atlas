# Working on historical settlements

The main thread coordinates every geographic assignment and takes responsibility for reviewing each submission. Read [the review procedure](docs/review/process.md) and the issue definition before editing a site.

The current deliverable is one place through time. Keep each reconstruction anchored in metres at its own date. The historical reader excludes individual agents, health, trade and economy systems. Leave legacy experiments isolated from this experience.

## Claim and research

- Start from a single issue naming an owner, normalized geographic bounds, an interval with an exclusive end, a branch and a historical brief. Work within that accepted assignment. If a neighboring team needs shared infrastructure, ask the lead to coordinate the shared edit.
- Research the claimed place during that specific period before building it. Begin a written brief with dated sources, locators, geographic anchors, a period chronology, evidence by topic, uncertainties and proposed implementation choices. Search the local language and contemporary place names when possible.
- Distinguish evidence for the exact place and period from later maps, nearby comparisons and illustrative reconstruction choices. Make conflicts and missing sources visible. Do not use invented citations, assumed historical headcounts, present-day borders as historical facts, or current monuments at earlier dates.
- Keep the renderer in native WebGPU and WGSL. Runtime rendering packages are outside this project's design. Express local dimensions and movement in metres and seconds and preserve world registration.

## Submit and review

- Submit a pull request containing every code, data, test, attribution and documentation change for the issue. Include the historical brief in the same revision, link it directly and summarize the claims and uncertainties in the PR.
- The main thread takes the PR for review on the exact source commit. It reads the diff, checks the evidence against the primary material or best available edition, tests the geographic and time boundaries, and records its decision. A new commit requires a new review.
- The claim ledger checks overlap and binds review records to commits. It cannot judge research quality. Author submissions alone never complete a review. The pilot was authored on the main thread and is explicitly a self-check.
