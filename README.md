# Billing System for Grocery Market – Project Notes

This repository now ships a fully interactive front-end prototype of the **Jirawala Axis Partner Portal** alongside the functional specification that guided its build. Open `index.html` in any modern browser to explore the experience.

## What’s included

- `index.html`, `assets/css`, and `assets/js` deliver the complete public website and admin console described in the specification. Data persists locally via `localStorage`, so partners, catalogues, point approvals, and leaderboard states survive refreshes.
- [`docs/jirawala-axis-functional-guide.md`](docs/jirawala-axis-functional-guide.md) remains the source of truth for behaviour—it maps directly onto the implementation in this repository.
- Legacy PHP billing samples (`bill.php`, `bill1.php`) are untouched; they are no longer part of the active portal workstream.

## Getting started

1. Double-click `index.html` (or serve the repo with any static web server) to load the portal.
2. Use the admin password `axis@2025` to sign in, manage partners, approve points, upload catalogues, and configure the leaderboard scheme.
3. Update the company profile, scheme text, or conversion rate from the **Settings** panel to see the public pages adapt immediately.

Because the prototype is front-end only, integrations such as email delivery, WhatsApp automation, and off-device backups are simulated. Refer to the functional guide for recommended production services if you plan to graduate this build to a hosted environment.
