---
title: "Git worktrees for coding agents: why two green branches can still break the build"
metaTitle: "Git Worktrees for Agents: Test the Combined Change"
metaDescription: "Reproduce a clean Git merge that breaks at runtime, then coordinate parallel coding agents with a shared contract and an integration gate."
description: "Two isolated worktrees, passing tests and no merge conflicts. A runnable lab shows why that is not enough and how to verify the combined behavior."
date: "2026-12-31"
language: "en"
author: "José Miguel Fernández"
readingTime: "8 min"
translationSlug: "git-worktrees-agentes-pruebas-integracion"
commercial:
  role: technical-authority
  audience: technical
  cluster: api-integrations
cover:
  src: "/images/blog/covers/git-worktree-integration-contract.avif"
  alt: "Two branches with passing checks converge into an integration that fails."
tags: [git, worktrees, coding-agents, integration-testing, openspec]
---

One coding agent changes the shape of an invoice payload. Another implements an export using the old payload. Their files do not overlap, their unit tests pass, and Git merges both branches without a conflict. Yet exporting a real invoice raises a missing-key error.

This is a **semantic conflict**: the changes disagree about behavior, not about lines of text. Git worktrees isolate working files and indexes. They do not isolate assumptions. Before parallelizing coding agents, it is worth reproducing this failure without a single AI tool in the loop.

## Run two independent experiments

[Download the Git worktree contract lab](/downloads/git-worktree-contract-lab.zip). Extract it into an empty directory with Git, Bash and Python 3 installed.

```sh
bash 01-uncoordinated.sh
bash 02-contract-first.sh
```

The two scripts create and remove their own temporary repositories. They do not modify an existing repository, configure a remote, call a model or require a network connection. The first script expects the integration failure; it succeeds only if that failure is reproduced. The second starts from a fresh repository and verifies the alternative. The archive includes actual run logs from Git 2.56.1 and Python 3.12.16 on 31 December 2026.

## Experiment 1: a clean merge is not a compatible change

The invoice generator starts with a single field, `amountCents`:

```python
def invoice():
    return {"amountCents": 1299}
```

Create two worktrees from the same commit, rather than two folders with unrelated copies of the repository:

```sh
base=$(git rev-parse HEAD)
git worktree add -b producer-change ../producer "$base"
git worktree add -b export-change ../export "$base"
```

Worker A owns the producer. It renames the amount to `amountMinor`, adds a currency and adapts its unit test:

```python
def invoice():
    return {"amountMinor": 1299, "currency": "EUR"}
```

Worker B owns the export. It still sees the initial producer and writes a CSV formatter with a test based on the old example:

```python
def export_row(invoice):
    return str(invoice["amountCents"])

# In the exporter unit test:
assert export_row({"amountCents": 1299}) == "1299"
```

That example is valid on B's branch. A's unit test is also valid on A's branch. Worker A modifies the producer and its test; worker B adds a new exporter and its test. Git sees no conflicting files and can combine both changes.

In the lab, the merged revision still passes **both** isolated unit tests. Now call the real producer and pass its result to the real exporter:

```python
from producer import invoice
from exporter import export_row

assert export_row(invoice()) == "1299,EUR"
```

The call fails with `KeyError: 'amountCents'`. No test of a mocked response would have exposed that particular disagreement if the mock retained the obsolete example. The example is small, but the same boundary can be a REST response, an event payload, a database migration or a public Java interface. A code agent can review every edited line and miss the contract change.

## Experiment 2: commit the contract before opening worktrees

In the second replay, start again with the original producer. This time, make an explicit coordination commit before assigning any implementation. Store a versioned target example, `invoice-contract-v2.json`:

```json
{
  "example": { "amountMinor": 1299, "currency": "EUR" },
  "csvRow": "1299,EUR"
}
```

Also commit the acceptance check that will run once both changes exist. It should not be disabled to allow a branch to pass.

```python
import json
from pathlib import Path
from producer import invoice
from exporter import export_row

contract = json.loads(Path("invoice-contract-v2.json").read_text())
actual = invoice()
assert actual == contract["example"], actual
assert export_row(actual) == contract["csvRow"]
```

This gate is not run against the unfinished baseline, because the export does not exist yet. It is an executable definition of the target behavior. Both worktrees start from the exact coordination commit. The producer's test now checks the actual result against the committed example. The exporter tests that same example and also rejects the obsolete payload. Its implementation changes to:

```python
def export_row(invoice):
    return f'{invoice["amountMinor"]},{invoice["currency"]}'
```

The exporter does not need to wait for the producer implementation to test the agreed shape. Conversely, the producer does not need to import the exporter. Only the integration gate needs both.

Merge into an integration candidate and execute the gate **on that revision**:

```sh
git merge --no-edit producer-change
git merge --no-edit export-change
python3 -m unittest discover -s tests -v
python3 integration_check.py
# Verify neither worker silently altered the agreed contract or gate.
git diff --exit-code "$base" HEAD -- invoice-contract-v2.json integration_check.py
```

Here, `base` is the coordination commit containing the example and acceptance check, not the previous version of the producer.

## What the actual runs demonstrate

| Observation                     | No shared contract | Contract committed first |
| ------------------------------- | ------------------ | ------------------------ |
| Producer branch checks          | 1 passed           | 1 passed                 |
| Export branch checks            | 2 passed           | 2 passed                 |
| Textual merge                   | Clean              | Clean                    |
| Combined isolated checks        | 2 passed           | 3 passed                 |
| Real producer → exporter        | KeyError           | Pass: `1299,EUR`         |
| Shared contract and gate intact | Not applicable     | Verified                 |

For the first run, the exporter branch includes the original producer test. In the second, it has two exporter tests, including the negative case. This is a deterministic example of compatibility testing, not a measure of coding-agent speed or reliability.

## Give the orchestration layer a useful dependency graph

The technique changes what it means to finish a task. Opening worktrees at the same commit is necessary but does not tell an agent what another branch is going to implement. A plain instruction such as "build CSV export" leaves the most important question open: which payload?

A useful hand-off for this example looks like this:

| Work item    | Owns                                 | Acceptance evidence                      |
| ------------ | ------------------------------------ | ---------------------------------------- |
| Coordination | Versioned contract and combined gate | Agreed example, expected row, same SHA   |
| Producer     | `producer.py`, producer tests        | Actual payload matches example           |
| Export       | `exporter.py`, exporter tests        | Example exports; legacy payload rejected |
| Integration  | The combined candidate revision      | Real producer/output path passes         |

This is a dependency graph, not a list of independent prompts. Coordination comes first; producer and export can run in parallel; integration depends on both. If a worker needs a different field or another format, stop and update the agreement before dispatching or resuming the affected tasks. Let the coordinating owner approve changes to the contract and gate. Otherwise, a worker can make its result green simply by rewriting the acceptance condition.

If you use spec-driven development, represent the shared interface in the specification and use the example as a concrete scenario: given an invoice of 1299 minor units in EUR, exporting the actual result must yield `1299,EUR`. Describe the producer and export ownership in the task breakdown, and make the combined gate a separate task with both dependencies. A design document can record why a coordinated rollout is acceptable, or why a versioned compatibility layer is necessary. For an implementation-oriented introduction to this workflow, see [orchestrating coding agents with Orca and OpenSpec](/en/blog/orchestrating-coding-agents-orca-openspec-sdd/) and the [Spring Petclinic filter lab](/en/blog/openspec-codex-spring-boot-filter/). The worktree experiment itself uses Git and Python, not an actual Orca, OpenSpec or Codex execution.

## Make the merge candidate the thing CI approves

Passing a workflow on each branch tip is a necessary local check, but it does not prove that the branch works with another pending change. Run the combined acceptance tests on a candidate built from the intended target and the pending work. For a small project, that can be an integration branch based on the current main. Where available, a merge queue can test the result with changes already in the queue; configure the required checks for the queue's combined commit.

If either input changes, invalidate the old result and test the new candidate. Keep the candidate disposable when it fails. Fix the responsible branch or renegotiate the specification, then rebuild the combination rather than pushing a known broken intermediate state to main. The acceptance gate should call real implementations across the boundary, not just independent copies of example data.

Finally, do not mistake a JSON example for a comprehensive schema. Define the allowed fields, types, edge cases and compatibility policy for production. The lab rejects the old payload intentionally: the changes are coordinated and tested as a unit. If the producer and consumer deploy independently, first plan overlapping-version compatibility, upgrade order and rollback. If the interface is HTTP or messaging, tests should exercise actual serialization and validation too.

## References

- [Git worktree documentation](https://git-scm.com/docs/git-worktree) for linked working trees and branch selection.
- [OpenSpec concepts](https://github.com/Fission-AI/OpenSpec/blob/main/docs/concepts.md) for change artifacts, requirements, scenarios and tasks.
- [GitHub merge queue documentation](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/managing-a-merge-queue) for validating a combined merge candidate where the feature is available.
- [Download both runnable experiments and their logs](/downloads/git-worktree-contract-lab.zip).
