## Claim

Closes #19

The worldtest agent authored [CORE-WORLDTEST](https://github.com/ariel-nathan/atlas/issues/19) on `core/worldtest` for the December 2026 Jerusalem reconstruction. This is shared infrastructure. It creates no geographic assignment and leaves the live ledger and claims CLI untouched.

## Historical brief

[docs/research/core-worldtest.md](https://github.com/ariel-nathan/atlas/blob/core/worldtest/docs/research/core-worldtest.md) connects the Survey of Palestine’s 1936 index entries 34, 137, 138 and 141 with modern Arabic and Hebrew street names and a 25 January 2026 account of Khan al-Zeit. The western church lanes and eastern markets meet at the project’s 35.23065° E editing line. The place names motivate overlapping requests. The project supplies the coordinates. Historical maps cannot establish a December 2026 street inventory.

## Implementation and tests

- `tests/claims-remote.test.mjs` uses independent Git clones and temporary bare hosts with only file transport enabled. Four competing local claims produce one published owner. An adjacent claim recovers after its stale push fails. The fixtures split December at the 15th and check a 31 December overlap.
- An author can advance a source while a ledger update succeeds. The tests expose a stale local branch after a default fetch, reject changed scope, reopen the corrected head and recover a lost verification push. A fresh clone checks the digest, prior receipt and neighboring assignment.
- [Hosted claims guide](https://github.com/ariel-nathan/atlas/blob/core/worldtest/docs/review/hosted-claims.md) gives the recovery steps. A separate disposable-clone check confirmed that reopening a verified row currently permits release. The guide recommends preserving previous acceptance throughout renewed review.
- `node --test tests/claims*.test.mjs` passed 6 of 6. `node --test tests/*.test.mjs` passed 42 of 42 in 21.2 seconds on Node 26.13.0 and Git 2.56.0 for Windows. Local Git transport required running outside the Windows command sandbox.
- The fixtures emulate Git ref updates. GitHub permissions, merge queues and historical judgment remain outside these checks. No runtime, images, simulation, renderer or Amboise files changed.

## Main-thread review

The lead should check the precise submitted commit, rerun the offline suite and compare the evidence and recommendations with the CLI and source records. A new commit requires a fresh review. This submission records the agent’s tests only.
