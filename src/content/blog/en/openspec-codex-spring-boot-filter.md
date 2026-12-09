---
title: "OpenSpec and Codex: a Spring Boot filter with tests you can reproduce"
metaTitle: "OpenSpec and Codex: A Tested Spring Boot Filter"
metaDescription: "Build a Spring Petclinic specialty filter with OpenSpec. Download the patch and verify pagination, empty results, and the unchanged JSON API."
description: "A Spring Petclinic lab with OpenSpec requirements, a downloadable patch, and tests for filter persistence, empty results, pagination, and the unchanged JSON endpoint."
date: "2026-12-09"
language: "en"
author: "José Miguel Fernández"
readingTime: "5 min"
translationSlug: "openspec-codex-filtro-spring-boot"
commercial:
  role: technical-authority
  audience: technical
  cluster: ai-automation
cover:
  src: "/images/blog/covers/openspec-spring-boot-filter.avif"
  alt: "Three cards represent the specification, code diff and test checklist."
tags: [openspec, codex, spring-boot, spec-driven-development, testing]
---

The [previous Orca and OpenSpec guide](/en/blog/orchestrating-coding-agents-orca-openspec-sdd/) stopped at the handoff. This follow-up tests the code and the edge cases that a reviewer can check. The lab uses OpenSpec and Spring Petclinic; it does not report an Orca Run or a Codex implementation session.

A specialty filter is a small feature until someone clicks Next and the filter disappears. Spring Petclinic already paginates its veterinarian directory. Its JSON API has a separate route. That gives the lab a concrete question: can you change the HTML list without changing either the unfiltered behavior or the JSON contract?

## Reproduce the baseline

The lab starts from Spring Petclinic commit `1a87d2987d2cb7bd4247859db286b068cad1c40c`. Use a disposable checkout, Java 21 and the repository's Maven wrapper. In the baseline, `GET /vets.html` slices the full list five at a time; it does not take a specialty parameter. `GET /vets` still returns the complete collection.

```sh
git clone https://github.com/spring-projects/spring-petclinic.git
cd spring-petclinic
git checkout 1a87d2987d2cb7bd4247859db286b068cad1c40c
npx --yes --package=@fission-ai/openspec@2.3.0 openspec init --tools codex --scope project --profile core
npx --yes --package=@fission-ai/openspec@2.3.0 openspec new change filter-vets-by-specialty
```

OpenSpec 2.3.0 installed seven Codex skills under `.agents/skills/` in this checkout. `openspec new change` created the change directory, not the finished requirements. Fill in the artifacts before assigning implementation. `openspec validate filter-vets-by-specialty --strict` checks the artifacts' structure; it does not run Java or establish that the implementation meets them.

## Specify the boundary a reviewer can see

- No filter: existing five-row HTML pages and the full JSON response remain unchanged.
- Matching filter: trim surrounding whitespace, match the entire name case-insensitively and use the matching rows to compute totals.
- Zero matches: show an empty state at page one, not a redirect to itself.
- Several pages: keep the normalized specialty in links and redirects; submitting a new specialty starts at page one.

The important design choice is where to filter. Filtering after `findAll(pageable)` answers a different question: which vets on the current unfiltered page match? A JOIN in the filtered query applies the condition before counting or slicing. The filtered path has stable ID ordering; the existing unfiltered path remains unchanged. This design does not add a search service, alter the API or claim to benchmark the query.

## Define the handoff before creating workers

For a change this small, one implementation owner plus an independent review is simpler than three agents editing the same route. A useful review task is narrower than “review the PR”: check that the count and slice come from the same predicate, that links carry the same normalized filter, and that page one with no matches returns HTML instead of a redirect. Provide the commit, the spec directory, and the exact test command. Keep the reviewer off implementation files unless a defect is handed back.

In Codex, a short review brief is enough: “Read the OpenSpec scenarios and the diff. Do not edit the implementation. For each scenario, name its test and flag anything that is untested.” If using [Orca’s orchestration workflow](https://orca.dev/docs/cli/orchestration), put implementation and review in separate tasks and make review depend on the implementation commit. The same handoff works as a normal pull-request review.

## Test the rendered links, not just the repository

The default H2 seed has two matches for radiology, fewer than the page size. Add four synthetic matching vets in a transactional test fixture. It now takes two pages; the second contains one match. A mock returning off-the-shelf rows would not exercise the JPQL, its count or whether Thymeleaf actually encodes the filter in the next link.

| Request                          | What the test verified                                                                                                          |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `/vets.html`                     | HTTP 200; ten total vets in the test fixture, two pages and James Carter still shown.                                           |
| `/vets.html?specialty=RADIOLOGY` | Six matches over two pages; Helen Leary is shown and James Carter is absent. The test also passes whitespace around the filter. |
| `/vets.html?specialty=unknown`   | HTTP 200 and a visible empty state, with zero results.                                                                          |
| Filtered pages 1, 2 and 3        | The link retains the specialty; page 2 contains the remaining match; page 3 redirects to page 1 with the filter intact.         |

On Java 21 and Spring Boot 4.2.0, the four integration tests and three existing controller tests passed, including the JSON endpoint check. This verifies Spring MVC, the rendered Thymeleaf links and the H2-backed query. It does not measure production database performance.

## What gets merged

[Download the patch and OpenSpec artifacts](/downloads/openspec-petclinic-lab.zip). Extract them into the checkout from the first section, then run:

```sh
git apply --check petclinic-filter.patch
git apply petclinic-filter.patch
npx --yes --package=@fission-ai/openspec@2.3.0 openspec validate filter-vets-by-specialty --strict
./mvnw -Dtest=VetControllerTests,VetSpecialtyFilterTests test
```

If your JVM cannot attach Mockito dynamically, supply its test agent at startup rather than skipping the existing controller tests. Review the [pinned Petclinic code](https://github.com/spring-projects/spring-petclinic/tree/1a87d2987d2cb7bd4247859db286b068cad1c40c) and the [OpenSpec setup guide](https://github.com/Fission-AI/OpenSpec/blob/main/docs-lab/start/setup.md) if you adapt the recipe to a different project.
