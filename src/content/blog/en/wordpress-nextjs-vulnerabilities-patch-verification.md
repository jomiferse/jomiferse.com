---
title: "How to verify the WordPress and Next.js security patches"
metaTitle: "How to verify WordPress and Next.js patches"
description: "Triage WordPress and Next.js vulnerabilities, confirm which versions are deployed and verify that the patches are working in production."
date: 2026-11-28
author: "José Miguel Fernández"
readingTime: "6 min"
translationSlug: "vulnerabilidades-wordpress-nextjs-triaje-parches"
commercial:
  role: technical-authority
  audience: technical
  cluster: technical-audit
cover:
  src: "/images/blog/covers/backend-audit-before-rewrite.avif"
  alt: "Magnifying glass over an alert in a software architecture diagram"
tags: [web-security, wordpress, nextjs, vulnerabilities, deployment]
---

Triage starts in production. Your `pnpm-lock.yaml` can be up to date while a replica still serves traffic from an older image. To decide how urgently to act, check which artefact is deployed, which features are exposed and which data or privileges depend on them.

The WordPress and Next.js cases show how to apply that approach to flaws involving permissions, sessions and caching. The table lists the versions that introduced each fix. When deploying, choose a compatible release on a maintained branch that includes the patch.

## Advisories, exposure and fixed versions

| Advisory                 | What to check in your deployment                                                                                                                                                 | Fixed version                                                                                                                                                                               |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| WordPress core           | The release addresses unauthenticated disclosure of private terms through REST search and a Multisite privilege escalation from Administrator to Super Admin, among other fixes. | `7.1.5` on the `7.1` branch. For earlier branches, check whether a backport is available for your branch. [WordPress release](https://wordpress.org/news/2026/11/wordpress-7-1-5-release/). |
| Next.js, CVE-2026-119346 | Affects `15.0.0–15.5.28` and `16.0.0–16.4.4` when an App Router Edge route handler or a Pages Router Edge API route sets cookies through `NextResponse`.                         | `15.5.29` and `16.4.5`, respectively. [Maintainer advisory](https://github.com/vercel/next.js/security/advisories/GHSA-f3mh-rxg3-f5g2).                                                     |
| Next.js, CVE-2026-119349 | Affects `16.0.0–16.4.4` in App Router apps that pass binary arguments to functions using the `use cache` directive.                                                              | `16.4.5`. [Maintainer advisory](https://github.com/vercel/next.js/security/advisories/GHSA-rhh4-g77r-r9qj).                                                                                 |

For CVE-2026-119346, an internal header, `x-middleware-set-cookie`, duplicated the cookie value in the public response. Same-origin JavaScript could read that value from an affected response even when the cookie used `HttpOnly`. For CVE-2026-119349, a cache key collision could cause results to be shared across users. The impact depends on what the cached function returns. The application cache can still serve results when the CDN bypasses caching on private routes.

## How to check your exposure

1. **Identify the running version.** For WordPress, verify the core version and whether Multisite is enabled. Record plugin and theme versions so you can review their advisories separately. For Next.js, identify the version of `next` in the artefact serving traffic and record the deployment ID. Include any replicas or regions that may still serve an older build.
2. **Match each advisory to the features you use.** Record whether WordPress uses private terms or local site administrators. In Next.js, find the Edge routes that set cookies and the functions using `use cache` with binary inputs. Flag the functions that return user-specific data. Record how long the affected version was live.
3. **Prioritise by impact on your application.** Treat a potential isolation failure as urgent if the affected result can contain private documents. If you see evidence of exposure or unexpected privilege changes, preserve the logs and investigate while the patch is being deployed.

## What to verify after patching

| Area                         | Check with test data                                                                                                                               | Expected result                                                                                                                                          |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| WordPress REST and Multisite | Run ordinary public search flows. In Multisite, use a local administrator test account to confirm that its permissions are scoped to its own site. | Public responses exclude private terms and the local administrator keeps only the expected permissions.                                                  |
| Next.js Edge sessions        | Sign in normally with a test account and inspect header names and attributes on the patched route.                                                 | The public response omits `x-middleware-set-cookie`, the session cookie retains `HttpOnly` and sign-in works. Keep the cookie value out of the evidence. |
| Next.js application cache    | Use two test accounts with different data and go through each account's normal workflow after deployment. Check the first and subsequent visits.   | Each account sees only its own result and the application still works with caching enabled.                                                              |

If a shared cache may have retained results served across accounts before the patch, identify the affected layer and entries and invalidate them using the mechanism for your deployment. If evidence points to session exposure, assess which sessions to revoke and which logs can help establish the relevant dates and accounts. Keep tokens, cookies and customer data out of the tracking ticket.

## What to record before closing the change

Record the advisory, the previous version, the patched artefact, the deployment time and the test results. Note when the affected build stopped serving traffic and any open investigation items. If the patch breaks a critical workflow and you need to roll back, use a previously verified patched artefact or temporarily take the affected feature offline while you prepare a new release.

If you need to explain the impact to a website owner, share the [business summary and questions for their maintenance provider](/en/blog/website-security-vulnerabilities/).
