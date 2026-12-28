---
title: "Job sheet template: from accepted quote to invoice review"
description: "Download an Excel job sheet and office review template. Track labour, materials and approved changes without duplicating quotes or invoices."
date: 2026-12-28
author: "José Miguel Fernández"
readingTime: "8 min"
translationSlug: "plantilla-parte-trabajo-presupuesto-factura"
commercial:
  role: buyer-led
  audience: business
  cluster: process-automation
cover:
  src: "/images/blog/covers/job-sheet-quote-to-invoice.avif"
  alt: "Illustration of a quote, a job sheet and an office review connected by the same reference"
tags: [automation, internal-tools, excel, small-business]
---

A customer accepts a quote in a message. The next day, a technician completes an installation, spends longer than expected and reports that an additional component may be needed. When the office prepares the invoice, there is a quote, a couple of messages and no clear reference connecting them.

A prettier job sheet alone will not solve this. The sheet should connect what the customer agreed to, what happened on site and what can be charged. If something changes, the office needs to know before issuing an invoice.

I've prepared a two-tab Excel template to test this workflow in a small installation, maintenance or field service business. You do not need to commission an application to get started.

**[Download the Excel job sheet template (.xlsx)](/downloads/job-sheet-template.xlsx)**. It includes a fictional worked example, editable fields, direct cost calculations and an office review before invoicing. Save one copy per job. Before using it, clear the example values in the yellow cells on both tabs and enter your own data; keep the blue formulas. It is not invoicing software and does not replace your existing quote and invoice register.

## Use one reference from quote to invoice

When the customer accepts a quote, assign a job ID such as `TR-001`. Associate it with the quote and its version, for example `P-104 / v1`. If your quote already has a unique reference that can identify the whole job, use that rather than inventing another identifier.

The office checks the register of quotes and jobs before creating a sheet. If the ID exists, open the existing sheet. Otherwise, create one and associate the accepted quote. The technician receives the reference and agreed scope rather than retyping commercial customer details.

When the work is finished, the office reviews the same reference. The internal register links the job ID to the eventual invoice number. If there are multiple visits, keep one job with separately identified visits (such as `TR-001-V01` and `TR-001-V02`) rather than accidentally creating two jobs for one quote. The downloadable workbook starts with the simpler single-visit case.

## What the job sheet should contain

These are the fields I would test before adding photos, maps, digital signatures or a complicated scheduling system.

| Field                 | What to record                                               | Owner                 |
| --------------------- | ------------------------------------------------------------ | --------------------- |
| ID and quote          | `TR-001`, `P-104 / v1`, date accepted                        | Office                |
| Visit and agreed work | Visit date, assigned technician, accepted scope              | Office                |
| Execution             | Scheduled, in progress, completed or issue                   | Technician            |
| Hours and materials   | Planned and actual; quantities or a reference to the detail  | Technician            |
| Work evidence         | Reference to signed job sheet, delivery note or visit record | Technician            |
| Scope change          | Description, proposed price and approval status              | Technician and office |

Record the actual time, not the estimate. If the visit was planned for two hours and took three, retain both figures. Leave an unknown cost pending; zero should mean there was genuinely no cost. You do not need to duplicate all customer details in every document. Keep references to information in the appropriate system and give people access only to what they need.

## Worked example: a fixed-price installation

Imagine a fictional company with an accepted quote to install a light fitting for **€120 before tax**. The company expected two hours of labour and €15 of materials. In practice, the job takes three hours, at an internal cost of €15 per hour, and uses €18 of materials.

| Item           | Planned | Actual |
| -------------- | ------: | -----: |
| Hours          |     2 h |    3 h |
| Labour cost    |     €30 |    €45 |
| Materials cost |     €15 |    €18 |
| Direct cost    |     €45 |    €63 |

The agreed base price is still €120. The €63 is the direct cost of completing the job: `3 × 15 + 18`. The difference of €57 is not net profit; other business costs have not been deducted. Internal hourly cost is also different from the rate charged to the customer.

During the visit, an additional length of cable trunking is proposed for €25. The customer has not approved it and the extra work has not been done. Record the scope change separately instead of silently editing the accepted quote.

On the **Office review** tab, explicitly excluding the extra for now gives a candidate amount of €120, if the base job can be invoiced. If the extra is subsequently approved and that approval is recorded, the candidate amount becomes €145 when that additional scope is due to be invoiced. If the extra is still pending and no one has decided to exclude it, the template leaves the amount pending. Review again whenever scope, cost or evidence changes. Treat these figures as illustrative, not rates or tax instructions.

## What to check before issuing an invoice

Finishing the work, approving a change and being ready to invoice are different events. The technician records execution, the customer approves changes and the office reviews the proposed invoice.

| Check                                                 | If it fails                                                             |
| ----------------------------------------------------- | ----------------------------------------------------------------------- |
| The ID exists once and has not been invoiced          | Open the existing record and reconcile before creating another document |
| The work is completed and there is evidence           | Return it to the owner with the missing information                     |
| Scope and base price match the accepted quote version | Check the quote instead of correcting it from memory                    |
| Actual hours and materials are recorded               | Complete the internal cost or identify what is missing                  |
| Any extra included has approval and evidence          | Exclude it from the proposed invoice or wait for a decision             |
| Office review has a person and date                   | Do not issue the invoice yet                                            |

The second tab links the ID, status, cost and price from the job sheet without retyping them. Duplicate detection is **manual**, against the company's official register: Excel cannot know what other files or invoices exist. Nor can it determine whether a signature or approval is valid. The result supports review rather than issuing an invoice automatically. Once the invoice is issued, record its reference and retain the job sheet. The template assumes one invoice per job. If an extra is approved after the base invoice is issued, handle it through your invoicing system and retain both references; do not erase the issued invoice or bill the full amount again.

## Run two tests before using the template

1. **Duplicate:** try to create a second sheet for `TR-001`. Search the register before saving. If it already exists, open that sheet. If the job already has an invoice reference, do not mark it ready again. The workbook flags a job when the reviewer marks its ID as non-unique or an issued invoice reference has been entered.
2. **Change:** in the example, change the extra decision from “Exclude for now” to “Pending”, then to “Approved” without entering approval evidence. The candidate amount remains pending in both cases. Add a fictional approval reference and it becomes €145. Remove the reference and exclude the extra again: the amount returns to €120.

Also check that changing actual hours from three to four increases direct cost from €63 to €78 without changing the agreed fixed price. Clearing actual hours leaves direct cost pending instead of treating missing information as zero.

## Trial the workflow for one week

Pick a common type of job rather than the most exceptional one. For a week, the office creates a job sheet from an accepted quote, the technician records the visit and the office performs the review. Record five things for each job:

- minutes spent transferring quote information and preparing the invoice;
- instances where the same information had to be typed again;
- sheets returned because information was missing;
- duplicates and changes without recorded approval;
- completed jobs still awaiting review, and when they were identified.

At the end of the week, compare with similar earlier jobs if you have the data. Otherwise, keep the trial as a baseline. Ask the team which step still causes the most trouble. Do not attribute savings to the workbook before measuring them.

## When to digitise the workflow

If a shared workbook, a stable identifier and a short review solve the problem, keep them. If the office still copies information, a small integration that creates one job per accepted quote may be sufficient. If several technicians need mobile access, different permissions, multiple visits or a reliable change history, an internal application may be more appropriate.

Before requesting a software proposal, bring one complete example (without unnecessary personal data), the issues found in the trial, and the two exception cases: duplicate and scope change. Ask the provider to demonstrate that creating the same job twice does not produce two jobs and that the office can separate a pending change from the accepted base work.

The guide to [alternatives to Excel for operational workflows](/en/blog/excel-alternatives-operational-workflows/) goes deeper into the options. If the trial shows the problem is the handover from quote to visit to invoice, I can help assess an [internal business tool](/en/services/internal-tools/) that digitises just that part without replacing your entire management system.
