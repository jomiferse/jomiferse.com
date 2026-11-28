---
title: "WordPress maintenance checklist: backups, updates and forms"
description: "A WordPress maintenance routine for testing backups, updating plugins and checking that enquiries still reach the right inbox or CRM."
date: 2026-11-28
author: "José Miguel Fernández"
readingTime: "6 min"
translationSlug: "checklist-mantenimiento-wordpress"
commercial:
  role: buyer-led
  audience: business
  cluster: wordpress
cover:
  src: "/images/blog/covers/wordpress-maintenance-checklist.avif"
  alt: "A web form beside a checked envelope and a stack of backup disks"
tags: [wordpress, website-maintenance, backups, forms]
---

A WordPress site can load perfectly while no longer delivering quote requests. Email may have stopped working, or the form may accept a submission that the CRM then rejects. For a business website, I'd call an update complete once I've seen a test enquiry at its destination and know which backup we can recover if the update goes wrong.

Use this checklist to run the review yourself or ask your provider for evidence. Start with the form that brings in the most business and name the person who receives alerts. If several forms share the same workflow, pick one per distinct delivery configuration or integration.

## What to check and when

| When                    | What to check                                                                                                                 | Evidence I'd keep                                                       |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Before an update        | There is a recent copy of the files and database. Changes with compatibility risks have been tested in a staging environment. | Backup timestamp, versions and test results.                            |
| After an update         | A visitor can open a service page on a phone, fill in the form and submit an enquiry.                                         | Test enquiry found in the inbox or CRM.                                 |
| Between updates         | Someone receives failed backup alerts and checks in with the people who use the inbox or CRM every day.                       | A received alert and a named person responsible for reviewing it.       |
| During a recovery drill | A backup can be restored in isolation and the contact journey works there.                                                    | Timestamp of the recovered data, time taken and test submission result. |

Set the frequency according to the work you could lose. If the site stores enquiries every day, choose a backup interval based on how much recent data the business can afford to lose. How often to run a recovery drill is a separate decision. Repeat the restore when you change hosting or backup tools, since that can change the credentials and steps needed to bring the site back.

## Restore a backup before you need it

WordPress stores files and the database separately. A typical full recovery needs both. Check what's included, where it's stored and whether you can reach a copy when your primary host is unavailable. The [official WordPress backup guide](https://developer.wordpress.org/advanced-administration/security/backup/) explains what each part contains.

Run the drill in an isolated environment. Restrict access and disable customer email and live integrations before testing. Open the admin area, load a page with images and submit the form to a test inbox. Note the backup timestamp and the time from the recovery request to a working site. Include the time it takes to locate and retrieve the files.

Here's a fictional example. If your backup is from 08:00 and you need to restore the site at 12:00, an enquiry saved only in WordPress at 09:40 would disappear when you replace the database. Before restoring, identify what changed after 08:00 and what you can recover from email, the CRM or an export of the current database if it is still accessible. If a plugin caused the failure, check whether you can roll it back safely with the database in its current state. Some plugins also update their stored data when a new version is installed.

## Prepare the test journey before updating

1. **Record what will change.** Identify the WordPress core, plugins and theme versions involved. Read the release notes and pay particular attention to your form plugin, email plugin and CRM integration. Update order depends on compatibility, as the [WordPress update guide](https://wordpress.org/documentation/article/updating-wordpress/) explains.
2. **Try higher-risk changes before going live.** Use staging with representative versions and configuration. If you can apply changes in batches, record what goes into each one so you can narrow down a failure.
3. **On the live site, test as a visitor.** Open a private window on a phone, visit a service page and fill in the form with fictional details. Include a unique reference such as `WP-TEST-1128-01`. If the site sends enquiries to several destinations, check each agreed route.
4. **Find that reference at the destination.** Check that the team can open the message or record, that the required fields made it through and that it reached the expected inbox or sales queue. Mark the enquiry as a test so nobody handles it as a real lead.

If the site shows a success message and the team can't find the reference, start by checking whether the form saved the submission. If it did, look at the mail delivery log or the CRM response. If the submission is missing and the form was meant to save it, check how the site accepts submissions before changing the connector. The [guide to forms and CRM integration](/en/blog/integrate-crm-forms-payments/) goes into that diagnosis in more detail.

## What to ask for in a WordPress maintenance report

One row per update is enough if it helps someone diagnose a later incident. This fictional example is ready to adapt.

| Date and change                    | Backup and scope                     | Test and result                                           | Owner                                                     |
| ---------------------------------- | ------------------------------------ | --------------------------------------------------------- | --------------------------------------------------------- |
| 28 Nov, 09:45. Form plugin update. | Backup at 09:30. Files and database. | `WP-TEST-1128-01`. Confirmed in the sales inbox at 09:49. | Development checks submission and sales confirms receipt. |

When comparing [WordPress maintenance plans](/en/services/wordpress-maintenance/), ask who receives alerts, which incidents are covered and who decides whether to restore a backup. Ask when a restore was last tested and where the team records enquiries that need to be re-entered. If you are also changing pages or URLs, prepare a separate [URL inventory and migration test plan](/en/blog/website-redesign-seo-checklist/).
