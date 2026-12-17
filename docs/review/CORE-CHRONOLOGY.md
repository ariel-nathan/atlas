## Claim

Closes #93. CORE-CHRONOLOGY is a shared interface for dates and construction vocabularies on the private Jerusalem project. The main thread authored this change. The five geographic issues are separate assignments.

## Historical brief

[docs/research/core-chronology.md](https://github.com/ariel-nathan/atlas/blob/core/chronology/docs/research/core-chronology.md) explains civil versus astronomical numbering and why the Gihon Spring, eastern Roman street, Ashrafiyya and Hurva require separate dated views. The evidence dates individual features with different degrees of confidence.

## Implementation and tests

The period type gains five distinct styles. The new chronology helper preserves the signed years used in the claim ledger. Both tests in tests/jerusalem-chronology.test.mjs passed, including the era boundary, malformed signed years and the absence of a zero year. Strict TypeScript checks passed for both source modules. The viewer will use this helper once its integration is reviewed. This change has no runtime assets or screen output.

## Main-thread review

This is a lead-authored submission. The lead will record a self-check against the submitted commit before the period authors start. It carries no third-party approval.
