## Claim

Closes #32

CORE-EVIDENCE, Jerusalem through time. The main thread adapted a local prototype by the evidence agent and reviewed the five files in this submission. This shared tool adds no place or year claim.

[Reading Jerusalem’s evidence](https://github.com/ariel-nathan/atlas/blob/core/evidence/docs/research/core-evidence.md) is at `docs/research/core-evidence.md`.

## Historical brief

The guide uses the Byzantine street in Area S2, Wilson’s 1865 survey and the 1936 Old City sheet revised with 1945 evidence to explain uncertainty in dates, location and appearance. It distinguishes the author’s claim interval from observation dates. It explains which layers of the model use interpretive geometry.

## Code and checks

- Generate a navigable static reading library with `node tools/library.mjs`. Recheck with `node tools/library.mjs --check` from the integrated project.
- Index geographic work by year or modern district. Link a historical brief to its year and a printed map to its survey mode. Track the project source with a normalized SHA-256.
- Use only Node built-ins for publication. Escape text, permit only explicit HTTP(S) citations and known local targets, constrain the stylesheet by hash and avoid external page requests.
- Eight tests cover chronology, links, unusual characters, input and output paths, Markdown handling and reproducible digests. The integrated build checks the real collection and the viewer’s return links.

## Limitations

This is a restricted Markdown reader. Any unsupported HTML is displayed as text. There are no embedded external illustrations. A count of distinct addresses cannot measure independent sources. The generator does not judge whether a historical claim is sound.

## Review

This lead revision requires a recorded main-thread self-check on the exact commit. Generated reading pages will be delivered by the integrated build.
