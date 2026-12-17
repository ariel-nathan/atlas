# Recovering hosted claims and exact revisions

The remote `refs/heads/atlas-claims` determines who may edit a geographic cell. An accepted ledger update reserves the cell. A verified review also requires the **current author head** to equal the full commit recorded in that ledger. The [lead procedure](process.md) covers research, code inspection and the decision itself.

## Reproduce the races offline

Run from the repository root with Git and Node.

```sh
node --test tests/claims-remote.test.mjs
```

The [tests](../../tests/claims-remote.test.mjs) initialize a temporary bare repository per case, create independent clones, permit file transport only and clean up their fixtures. No GitHub account, existing ledger or network connection is needed. The host models ordinary Git branch updates. It does not emulate GitHub permissions, reviews or merge queues.

| Jerusalem case | Expected result |
| --- | --- |
| The western editing cell is reserved until 15 December, exclusive. Four editors request the rest of December under different names. | All four can write their own clones. Exactly one sibling commit wins publication. A fresh attempt reports the winning issue and owner. |
| A proposal crosses 35.23065° E by a small amount on 31 December. A second proposal starts exactly on the line. | The first overlaps the western claim. The adjacent eastern cell fits, but its stale ledger update must be rebuilt on the winner. |
| The author changes the agreed bounds after the lead prepares a receipt. | The old receipt can still reach the host. A default fetch leaves the local source branch behind. Explicit refresh marks it stale. The new scope fails review. |
| The author restores the scope and revises the brief. A neighboring claim lands during verification. | Renew review at the corrected head. The old report fails. Reapply the new decision on the accepted ledger only after checking the head and review again. A fresh audit checks the new SHA-256 digest, neighbor and old report in Git history. |

The [research brief](../research/core-worldtest.md) gives the editing rectangles, dates, street names and Git references. These examples use synthetic IDs. Shared infrastructure issues such as CORE-WORLDTEST never enter the geographic ledger.

## Lead checklist

Use a dedicated clone of the authorized host. Keep it on `main` with no author work. A failed command, missing ref or unexpected head interrupts the operation. Preserve local proposals and reports for comparison.

1. **Read the host.** Fetch the ledger into a local branch and inspect its rows. A regular clone may only have `origin/atlas-claims`. The CLI reads `refs/heads/` and can start a new local ledger if none exists.

   ```sh
   git fetch --atomic origin refs/heads/atlas-claims:refs/heads/atlas-claims
   git show refs/heads/atlas-claims:registry.json
   ```

2. **Refresh the source branches.** Add one explicit source refspec for every row with a head and for the proposed review. The example shows one synthetic branch. Repeat if the ledger moved and introduced more heads. Fetching atomically groups the local updates. It leaves the remote free to change.

   ```sh
   git fetch --atomic origin refs/heads/atlas-claims:refs/heads/atlas-claims refs/heads/history/jerusalem-test-9101:refs/heads/history/jerusalem-test-9101
   git rev-parse refs/heads/atlas-claims
   git rev-parse refs/heads/history/jerusalem-test-9101
   node tools/claims.mjs list
   node tools/claims.mjs check
   ```

3. **Prepare one change.** Follow [the claim and review commands](process.md) for the requested transition. For a PR, compare its repository, base, branch and `headRefOid` with the assignment and local source. Obtain those fields with `gh pr view PR_NUMBER --json headRepositoryOwner,headRepository,baseRefName,headRefName,headRefOid`. Review the submitted tree at that full ID. Publish the in-review state before recording a decision. Refresh again before verification. A successful `check` also permits claimed and in-review rows, so inspect the actual status.

4. **Publish only the ledger.** Record the old and proposed ledger IDs. Compare the advertised ledger with the old ID and any source with the exact PR head. For a new assignment the source might not exist yet. Only the authorized lead publishes the ordinary fast-forward. Check the advertised IDs again immediately afterwards.

   ```sh
   node tools/claims.mjs check-hosted origin OLD_LEDGER_SHA
   git push origin refs/heads/atlas-claims:refs/heads/atlas-claims
   node tools/claims.mjs check-hosted origin
   ```

5. **Audit before acting.** In a fresh clone repeat steps 1 and 2. Confirm the precise issue, owner, bounds and interval. For a verified submission compare the report, ledger head field, advertised source and PR head. The CLI recomputes the stored digest. Any separately authorized GitHub merge should require `--match-head-commit REVIEWED_SHA`. This conditions integration on the expected source even if it moved after the last read.

## Recovery decisions

- **Push rejected or result unknown.** Keep the old clone. Read the accepted ledger in a fresh one. If the proposed commit is already in its history, check the current row before acting. Otherwise retry the operation against the accepted state. A conflict leaves ownership with the recorded assignee. Avoid forcing, merging or rebasing competing ledger snapshots.
- **Source moved or disappeared.** Pause integration. Recover the author’s branch if missing. A changed scope needs correction against the accepted issue. For an updated head, run `review` again, repeat the evidence and code checks and write a fresh report. A previous receipt remains available as `git show OLD_LEDGER_SHA:review-ATLAS-9101.md`. Keep reviewed source branches available for future audits.
- **Verification push lost to another write.** Recheck the PR, report, exact source and accepted in-review row in a new clone. If unchanged, submit the same decision against that new ledger parent. If any changed, reopen review. Never release a previously verified cell just to clear a stale status.

## What the lead checks

The [CLI](../../tools/claims.mjs) checks the local ledger and source branches before reading the advertised tips. Use the full accepted ledger ID in place of `OLD_LEDGER_SHA`. The preflight permits a descendant proposal and expects that original ID on the host. After publication, omit the argument to require equality. Both invocations check each review against the hosted source branch. A successful read describes one moment in time. Compare the PR head separately at integration.

Reopening a verified claim keeps a pointer to the last approved ledger. Its receipt remains verifiable, and `release` cannot free the cell. Restrict publication to the lead. A reviewer string alone cannot establish who performed a review.
