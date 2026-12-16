---
title: EmDia
kind: Mobile app · everyday finances
summary: An app to keep household bills in order — rent, power, internet, credit card — with receipts attached to each payment, groups for people who share expenses, and full use with no sign-up and no internet.
order: 1
year: "2026"
stack: [React Native, Expo, TypeScript, SQLite, Supabase, Jest]
role: Personal project
links:
  # Web version (requires Google sign-in). Once the app is in the store, replace with the store link.
  live: https://emdia-two.vercel.app
cover: ../../../assets/projects/emdia-inicio.png
coverAlt: EmDia home screen with the December summary (R$ 2,524.79, 3 of 7 bills paid), the following months, the monthly balance with R$ 3,975.21 left over and the Minha Casa group with 2 of 5 bills paid.
frame: device
coverScroll:
  src: ../../../assets/projects/emdia-inicio-longa.png
  bar: ../../../assets/projects/emdia-inicio-barra.png
gallery:
  - src: ../../../assets/projects/emdia-grupos.png
    alt: Home screen scrolled down, showing the Minha Casa and Pessoal groups, the progress of each one and the list of upcoming payments with due dates and bills that still need an amount.
    caption: Groups and upcoming payments.
  - src: ../../../assets/projects/emdia-grupo.png
    alt: Minha Casa group page, with the total for each month, the expense split in equal parts, the progress of 2 of 5 bills paid and the upcoming payments.
    caption: Group page, with the expense split.
  - src: ../../../assets/projects/emdia-balanco.png
    alt: Income tab with the December balance — R$ 6,500.00 in, R$ 2,524.79 out, R$ 3,975.21 left over — and where the money went.
    caption: Monthly balance in the Income tab.
---

## The problem

Monthly bills tend to be scattered: the payment slip in your email, the receipt in your banking app, who-pays-what agreed in the household group chat. EmDia (Portuguese for "up to date") brings it all into one place with a simple idea: add a bill once, mark it when you pay it and watch the month fill up.

## What the app does

- **Monthly dashboard** with pending and paid bills, navigation across months and a carousel to move back and forth.
- **Recurring, installment or one-off bills**, including ones whose amount changes every month, with the value history of each.
- **Receipts:** a photo or PDF attached to the payment. From the banking app, just use the system "Share" sheet and pick EmDia — the app reads the amount, the date and the payee, suggests the matching bill and only records it after you confirm.
- **Groups** for people who split household expenses, with member invitations. The Personal space belongs only to whoever created it.
- **Credit cards:** statement import from CSV or PDF, with a review step before saving and a month-by-month spending analysis.
- **Income and monthly balance**, with the group's expenses split equally or in proportion to each member's income.
- **Due-date reminders** via notifications.

## Decisions

- **Offline-first, no mandatory sign-up.** Everything works without an account and without internet: the device's SQLite database is the source of truth. When you create an account (with Google), the data goes up to the cloud and a change queue syncs whatever was done offline once the connection is back.
- **Documents read on the device.** Receipts and PDF statements are parsed locally, using general rules rather than per-bank templates; the file and the extracted text are discarded after import.
- **Income privacy.** In the proportional split, each device publishes only its monthly total and the server returns only the percentages — members see each person's share, never anyone else's income.
- **Positive reinforcement without gamification.** Paying a bill gives a "mission accomplished" visual cue and a completed month gets a small celebration — no points, badges or competition between members.
- **Android and web.** The native app is for Android; for iPhone there's a web version that can be installed on the home screen, with the same screens and rules.

## How it was built

Development followed a spec-driven process: every feature started from its own specification — 27 so far — with product decisions recorded, revised after on-device testing and covered by automated unit, integration and acceptance tests, more than 300 test files in total.
