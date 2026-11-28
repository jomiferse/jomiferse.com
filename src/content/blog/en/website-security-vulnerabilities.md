---
title: "How to tell if a vulnerability affects your website"
metaTitle: "Website security vulnerabilities | What to check"
description: "Find out which security advisories apply to your website, what data could be exposed and what evidence to ask your maintenance provider for."
date: 2026-11-28
author: "José Miguel Fernández"
readingTime: "4 min"
translationSlug: "vulnerabilidades-seguridad-web"
commercial:
  role: buyer-led
  audience: business
  cluster: wordpress
cover:
  src: "/images/blog/covers/what-a-professional-website-needs-to-get-clients.avif"
  alt: "Illustration of several web pages connected to a contact inbox"
tags: [web-security, wordpress, nextjs, website-maintenance]
---

Imagine a customer signing in to your portal and seeing a document from another company. Your homepage still loads, your contact form works and your monitoring dashboard shows no errors. The problem only appears in a part of the site that is supposed to keep customer data separate.

A security advisory describes a flaw and the conditions under which it can cause harm. To find out whether it applies to you, ask **which version is running in production and whether your website uses the affected feature**. If both match the advisory, ask what access or data could have been exposed and for how long.

## WordPress and the risk of unauthorised access

WordPress 7.1.5 fixed a flaw that could expose private classifications, such as categories used internally. It also fixed a flaw in WordPress Multisite, which lets teams manage several sites from one installation. An administrator of a single site could take control of an account with permissions across the entire network. [Official WordPress release](https://wordpress.org/news/2026/11/wordpress-7-1-5-release/).

If you run a shop or a business website, ask your maintenance provider which core version is live and when they installed the patch. Ask them to check your plugins and theme too. Those components have their own security updates. Then test a workflow your business depends on. For a shop, that might be a test order. For a services website, send an enquiry and confirm it reaches the inbox or CRM.

## Next.js and the risk of exposing account data

Next.js fixed a flaw that could expose the data a site uses to recognise someone who has signed in. Another affected apps that temporarily store the results of certain operations involving files or other binary data. Those apps could serve a result from one account to another. A public homepage could still work normally in both cases. [Session advisory](https://github.com/vercel/next.js/security/advisories/GHSA-f3mh-rxg3-f5g2) · [Cache advisory](https://github.com/vercel/next.js/security/advisories/GHSA-rhh4-g77r-r9qj).

If you have a customer dashboard, a booking portal or a downloads area, ask your provider to review how sign-in works and where the app temporarily stores account data. One check after patching is to sign in with two test accounts and confirm each can only see its own data.

## What to ask your website provider

You can send this message as written.

> Which version is running on our website, and which security advisories apply to it? If any apply, when did you install the patch or when will it go live, what did you check for the period when we were exposed, and what test shows that the website still works?

Before closing the review, ask for the confirmed production version, the deployment date and a result you can understand. “We submitted a test enquiry and it reached the CRM” tells you what was checked. If you find unfamiliar admin accounts, unexpected redirects or signs that someone accessed customer data, ask the team to preserve the logs and treat it as a possible incident. That investigation covers what happened during the exposure window as well as what changes with the patch.

If you run WordPress, you can make these checks part of a [WordPress maintenance plan](/en/services/wordpress-maintenance/). For the developers handling the update, share the [technical guide with fixed versions and verification checks](/en/blog/wordpress-nextjs-vulnerabilities-patch-verification/).
