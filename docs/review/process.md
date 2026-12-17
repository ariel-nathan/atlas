# One place, one period, one accountable owner

## Assign a claim

Use the historical issue template. A location is a list of geographic boxes in longitude and latitude. The four values of each box are west, south, east and north, in degrees. A west value larger than east crosses the antimeridian. Shared edges are allowed. Use enough boxes to bound the actual footprint. Large rectangular claims are conservative and may reserve some extra ground.

Use half-open intervals for both space and time. An end date of 1496-01-01 frees that date for the next team. Write BCE years as signed, padded years without year zero. The calendar checks use proleptic Gregorian month lengths for indexing. Record the historical calendar and conventions in the brief.

The main thread assigns each submitted scope. Local operations, run from the repository root, are illustrated below. The pilot already holds its reservation.

```sh
node tools/claims.mjs list
node tools/claims.mjs claim docs/issues/ATLAS-0001.json
node tools/claims.mjs check
```

A claim joins the ledger on the separate `atlas-claims` branch. The tool checks all active intervals, then conditionally advances the Git reference from the previously read revision. A concurrent change rejects that write. The loser rereads the ledger, resolves any overlap and waits for an accepted assignment before starting. A failed call does not grant ownership. Verified places retain coverage.

For a hosted project, use a single authoritative ledger and restrict its updates to the main thread. Refresh that branch from the host before assigning. Publish the ledger update by an ordinary fast-forward push. The assignment takes effect across clones only after the server accepts that update. A stale push must be reconciled against the accepted ledger before another assignment. An issue assignee, label or comment by itself cannot reserve a place atomically. Local claims in independent clones have no shared lock. The local commands work offline. `check-hosted origin` reads advertised branch heads without modifying them. Follow the [hosted checklist](hosted-claims.md) before and after publication.

## Before implementation

Each assigned agent researches the location in the claimed interval. Read relevant accounts, surveys, archaeological reports or contemporary material where available and compare the interpretation with local scholarship. Check original dates, translated place names, uncertainty, source dependence and what changed immediately before and after the interval. Where contemporary evidence is absent, explain the alternative evidence and its limits.

Write a brief in `docs/research/` with the assigned branch slug. Cite material claims next to their source and give a page, folio, map, figure or stable record locator. Explain the layout, landmarks, structures, landscape, routes, surfaces and uses of the site during that period. Include cultural context where it explains a physical feature. Keep observations, reconstructions and illustrative details distinct. The Jerusalem reader omits individual simulations and economic models. Document the derivation of geographic controls and data reuse terms. Include unresolved contradictions and deliberately omitted later features.

## Submit the pull request

Put the issue definition, historical brief, all code and source-controlled data, tests, attribution and a proposed PR body in the issue branch. Record the body in `docs/review/ATLAS-NNNN.md`. Include the exact repository-relative path of the brief. Use the pull request template. On an authorized host, open a PR from that single issue branch against the agreed base and link its issue. When working locally, prepare a Git request-pull and a self-contained bundle of base, submission and ledger references for review.

## Main-thread verification

The lead takes responsibility for the submitted commit. Use the full commit ID in place of HEAD_SHA.

```sh
node tools/claims.mjs review ATLAS-0001 HEAD_SHA
```

The lead reads the complete diff and the brief, follows source links and checks the locators against what they are claimed to support. Check datums, historic dates, architecture, incompatible features, variation within the region, and unsupported precision. Verify the data files and their licenses. Run automated checks, inspect the reconstructed place and travel between scales in a WebGPU browser. Compare the same coordinates across neighboring periods, including terrain, reused structures and regional edges. A structural pass only checks the submission format. Research quality and the recorded decision remain the main thread’s responsibility.

If a change is needed, record specific findings, leave the issue in review and re-claim the new head after revision. Once verified, write the lead report with the exact commit, issue ID, evidence checked, code and test results, limitations, decision and who performed the review. Use headings `## Evidence`, `## Code`, `## Limitations` and `## Decision`. For a positive decision, put `VERIFIED` on its own line at the start of the decision, then explain the verdict. Use the following commands for a positive decision only.

```sh
node tools/claims.mjs verify ATLAS-0001 HEAD_SHA path-to-review.md
node tools/claims.mjs check
git show atlas-claims:review-ATLAS-0001.md
```

The report is saved in the ledger with its SHA-256 digest. A changed source head invalidates the review, even after an earlier acceptance. The ledger keeps prior versions in Git history. Verification neither merges the change nor publishes it. If an assignment is abandoned before acceptance, the lead can use `node tools/claims.mjs release ATLAS-NNNN "reason"`. Revisions to verified coverage stay with the existing issue until the lead assigns a successor.
