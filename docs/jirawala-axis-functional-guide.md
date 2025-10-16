# Jirawala Axis Partner Portal – Complete Functional Guide

This guide spells out, in everyday language, how the Jirawala Axis Partner Portal must behave **today**. Share it directly with the delivery team so they can build or audit the product without guessing. Every section focuses on observable behaviour, decision logic, success criteria, and failure handling – no technology choices are implied.

---

## 1. Product Overview

* **Goal:** Reward trade partners for their purchases, keep a transparent public leaderboard, and help the admin staff manage partners, points, catalogues, podcasts, and enquiries without leaving the portal.
* **Quarterly cycle:** Partners earn points across a three-month window (Jan–Mar, Apr–Jun, Jul–Sep, Oct–Dec). At the end of the quarter the leaderboard is frozen, winners are announced, and everyone starts again from zero for the next quarter while lifetime totals continue to grow.
* **Roles covered in this document:**
  * **Public visitor:** Any user browsing the public pages.
  * **Admin:** Internal staff member with credentials for the control panel. (Partners themselves do not log in in the current scope.)

---

## 2. Public Website (Visitor Experience)

### 2.1 Navigation

* Desktop: Persistent header with links – About, Portfolio, Leaderboard, Catalogues, Podcasts, Contact.
* Mobile: Hamburger icon opens a slide-in menu containing the same links. Close button or tap outside to dismiss. Menu must trap focus for accessibility.
* Every navigation item scrolls to the correct section or loads the correct page without page reload flicker.

### 2.2 About Page

**What must be visible**

1. Hero block with company name, tagline, and a hero image.
2. Four action buttons placed just below the hero:
   * **Call Now** – opens the user’s phone dialler with the main store number.
   * **WhatsApp** – opens WhatsApp (web or app) with a pre-filled greeting to the business number.
   * **Get a Quote** – smoothly scrolls to the contact form area on the same page.
   * **Visit Showroom** – opens Google Maps at the showroom coordinates in a new tab.
3. Editable content sections: About Us paragraph, Mission (highlighted card), What We Supply (checkmark bullet list), Who We Serve (coloured tags), Why Choose Us (exactly four cards with title + sentence).
4. Sidebar showing phone, WhatsApp, email, physical address (all clickable), and a weekly business hours table.

**Behaviour rules**

* All content must come from stored data so admins can edit copy and images without touching code.
* Buttons always use current company contact details from settings.
* If any contact method is missing in settings, hide the relevant button rather than leaving an empty action.

### 2.3 Portfolio Page (Partner Directory)

**Partner card contents**

* Logo image (or initial fallback), partner name, company/firm name, partner type badge (Designer / Carpenter / Dealer), city, and current-quarter point total.
* Badge logic:
  * **Verified** – blue check badge, shown only when admin marks partner as verified.
  * **Elite** – gold star badge, automatically shown when lifetime points ≥ 10,000.
  * **New** – green dot badge, automatically shown for the first 90 days after partner creation.
* Contact icons: Website (opens new tab), Phone (initiates call), Email (opens mail client).

**Controls at top**

1. Filter buttons for All / Designer / Carpenter / Dealer. The active filter is visibly highlighted.
2. Search input that filters in real time across partner name, firm name, and city (case-insensitive).
3. Sort dropdown:
   * By Points (highest to lowest) – default view.
   * By Name (A → Z).
   * By City (A → Z).

**Ordering rules**

* Partners marked "Featured" appear before all others regardless of the selected sort option. Within the featured block, respect the chosen sort.
* Only partners with `Active = true` appear on the public portfolio. Inactive partners remain hidden here but visible to admins.
* If no partners match the current filter/search, show a friendly message: "No partners found. Try adjusting your filters."

### 2.4 Leaderboard Page

**Top section**

* Heading "Quarterly Leaderboard" followed by the current quarter label (e.g., "2025 Q4"). If the quarter is locked, append "(Locked)".
* If the admin has activated a reward scheme, show a blue banner: `[{Scheme Title}] – The #1 ranked partner earns {Reward Description}.`

**Table behaviour**

* Columns: Rank, Partner (logo + name), Type badge, Current Quarter Points.
* Ranking logic:
  * Order by current-quarter points descending.
  * Partners with equal points share the same rank number. The next distinct partner uses the appropriate skipped rank (e.g., 1, 2, 2, 4).
* Row styling: Rank #1 gold tint, #2 silver, #3 bronze, others light grey.
* Filter buttons identical to portfolio; they hide non-matching rows but rank numbers remain unchanged.
* Whenever an admin approves points, this table updates immediately with no manual refresh required.
* Empty state: "Rankings will appear once partners earn points this quarter."

### 2.5 Catalogues Page

* Each catalogue appears as a card with file type badge (PDF = red, ZIP = blue), title, list of tags, optional version label, last-updated date, and Download button.
* Automatic "New/Updated" badge appears for 30 calendar days after a catalogue is added or updated.
* Controls: search input (title match) and tag pills. Tag filtering is AND logic – the catalogue must contain all selected tags to show.
* Only catalogues flagged `Active` are visible to the public. Admins can still see inactive entries in the backend.
* Download button starts the file download immediately using the stored file, not a placeholder link.

### 2.6 Podcasts Page

* Display cards in a responsive grid.
* Each card loads a YouTube embed (using the ID parsed from the URL), shows the video title, and shows the publish date.
* Videos are ordered newest first by publish date.
* Hover state reveals a play overlay icon.
* Empty state message: "No videos yet. Check back for industry insights and tutorials!"

### 2.7 Contact Page

**Left column**

* Buttons for Call, WhatsApp, and Email. Each action opens the appropriate app using company settings.

**Right column – Quote form**

* Fields: Name (optional), Phone (required), City (required), Requirement (dropdown), Message (optional text area).
* Validation:
  * Phone must be exactly 10 digits; block letters or shorter inputs and show inline error: "Please enter a valid 10-digit phone number."
  * City must contain at least two alphabetic characters.
  * Display red error text directly under the field.
* Submission flow:
  1. On success, show a green banner: "Thank you! We'll contact you within 24 hours." Keep it visible for ~5 seconds.
  2. Clear the form fields.
  3. Send the submission details to the admin through the configured channel (choose WhatsApp or email in settings; message template provided in section 8).
* Prevent duplicate submissions by disabling the submit button while the request is processing.

---

## 3. Admin Access and Shell

### 3.1 Login

* Login form accepts email (free text) and password.
* Only one master password is valid. When the wrong password is entered, show "Incorrect password. Please try again." without revealing which part was wrong.
* After three consecutive failed attempts, lock the login form for 15 minutes and show "Too many failed attempts. Try again in 15 minutes." Countdown timer optional but helpful.
* Successful login creates a session that persists for 24 hours of inactivity. Visiting any admin page without a valid session redirects to the login page with the notice "Please log in to access the admin panel."
* Clicking Logout clears the session immediately and returns to the login page.

### 3.2 Layout

* Left sidebar is always visible after login. It shows the company logo, navigation items (Partners, Points, Leaderboard, Catalogues, Settings, Reports, Activity Log), and the logged-in admin email with a Logout button.
* Main content area updates based on the selected navigation item. URL routes should reflect the selection so the browser back button works.
* On mobile, the sidebar collapses into a hamburger-triggered drawer similar to the public site navigation.

---

## 4. Partners Management (Admin)

### 4.1 Table View

* Columns: Partner Name + Firm, Type badge, City, Status (Active/Inactive), Verified badge indicator, Lifetime Points, Current Quarter Points, Actions.
* Inactive partners appear dimmed but remain selectable.
* Default sort: newest created first. Admin can toggle sort by name or lifetime points.
* Top toolbar: search by name/firm/city, filter chips for type, status toggles (All / Active / Inactive), and Export button.

### 4.2 Adding a Partner

1. Clicking "Add Partner" opens a modal form.
2. Fields (asterisk = required):
   * Partner Name*, Company/Firm (optional), Type* (Designer/Carpenter/Dealer), City*, State (defaults to Maharashtra but editable), Phone Number* (10 digits), Email Address*, Website (optional, must start with http:// or https://), Portfolio Links (optional repeatable list), Logo upload (JPG or PNG ≤ 2 MB), Verified checkbox, Featured checkbox, Active checkbox (checked by default).
3. Validation runs on save. Errors appear inline.
4. On success:
   * Modal closes and success toast "Partner added successfully!" appears.
   * Partner is inserted at top of list.
   * Current-quarter points and lifetime points start at 0.
   * "New" badge timer (90 days) starts immediately.
   * Verified/Featured flags respect the submitted checkboxes.
5. Cancel button closes the modal without saving and discards entered data.

### 4.3 Editing a Partner

* Edit action opens the same modal pre-filled with the partner’s data.
* Admin can adjust any field except ID.
* Saving reruns validation. Success message "Partner updated successfully!" appears.
* Additional behaviours:
  * Unchecking Active immediately removes the partner from public listings and leaderboard but keeps historical points for archives.
  * Checking Featured moves the partner to the featured block on the portfolio page.
  * Uploading a new logo replaces the stored image after confirmation.
  * Verified flag simply toggles the Verified badge.

### 4.4 Deleting a Partner

* Delete action opens a confirmation dialog summarising the consequences: removal from portfolio, leaderboard, and deletion of their point entries.
* Buttons: Cancel and "Yes, delete" (red). The confirm button is disabled until the admin types DELETE into a confirmation field.
* Upon confirmation, remove partner and all related point entries, then show "Partner deleted." The leaderboard refreshes to remove them.

### 4.5 Export

* Export button downloads an Excel/CSV file containing all partner records including status and point tallies.
* Date of export and admin email should be recorded in the activity log.

---

## 5. Points Management (Admin)

### 5.1 Table Overview

* Columns: Partner name, Invoice number, Invoice date, Purchase amount, Points, Status (Pending/Approved/Rejected), Submitted on, Notes, Actions.
* Default filter shows Pending entries first, followed by Approved and Rejected.
* Toolbar offers quick filters for Pending / Approved / Rejected and a date range picker.

### 5.2 Adding a Points Entry

1. Click "Add Manual Entry" → modal form with:
   * Partner selector* (dropdown of active partners sorted alphabetically with search).
   * Invoice Number* (unique per partner), Invoice Date*, Purchase Amount in ₹* (numeric only), Points to Award* (auto-calculated but editable), Notes (optional, internal only).
2. Points auto-calculation uses the current conversion rate set in Settings (default ₹10 = 1 point). Changing amount updates points; admin may override the final number.
3. Saving performs validations:
   * All required fields present.
   * Amount > 0.
   * Invoice number not already used for the same partner.
4. When saved, entry appears with status Pending. No points are added yet.
5. Success message: "Entry created. Awaiting approval."

### 5.3 Approving Points

1. Admin clicks Approve on a pending entry.
2. Confirmation dialog shows partner name, amount, and points.
3. On confirmation:
   * Status changes to Approved.
   * Points are added to the partner: `current quarter += points`, `lifetime += points`.
   * Approval timestamp and approving admin are stored.
   * Leaderboard recalculates immediately.
   * WhatsApp/email notification is sent to the partner (see section 8 for copy).
   * Action buttons change to a View button only.

### 5.4 Rejecting Points

1. Admin clicks Reject.
2. Dialog requires entering a rejection reason (cannot be empty).
3. On confirmation:
   * Status becomes Rejected.
   * No points are added.
   * Rejection reason and admin name are stored.
   * Partner receives rejection notification with the reason.
   * Entry becomes read-only.

### 5.5 Viewing Entries

* View action opens a read-only modal showing all details, approval/rejection info, and internal notes.
* Provide a "Download proof" link if supporting documents are stored (optional).

### 5.6 Adjustments and Negative Points

* Manual entries can accept negative points to correct mistakes (e.g., returns). These entries must still go through Pending → Approve/Reject.
* When a negative entry is approved, the partner’s points decrease accordingly.

### 5.7 History per Partner

* From the partners table, a "View History" button opens a drawer listing all approved entries for that partner with running totals and filters by quarter.

---

## 6. Leaderboard & Scheme Administration

### 6.1 Quarter Controls

Controls at top of page:

1. **Lock Quarter / Unlock Quarter**
   * Default state: unlocked.
   * Locking requires confirmation. Once locked:
     * No new point entries dated within that quarter can be added or approved.
     * Leaderboard shows "Locked" badge.
     * Snapshot Winners button becomes available.
   * Unlocking reopens the quarter for adjustments and removes the locked badge.

2. **Snapshot Winners**
   * Enabled only when the quarter is locked.
   * Clicking saves the current top 10 standings (partner, type, quarter points) to the Winners Archive with timestamp and approving admin.
   * Success message: "Snapshot saved for {Quarter label}."

3. **Reset Points**
   * Visible only when the quarter is locked.
   * Confirmation modal explains that current quarter points will reset to zero and the system will roll to the next chronological quarter.
   * Admin must type RESET to enable the confirm button.
   * On confirmation:
     * All partners’ current quarter points become 0.
     * Lifetime points stay untouched.
     * Quarter label updates to the next quarter automatically.
     * Archive entry is created noting the reset.
     * Success message: "Points reset. {Next quarter} has begun!"

### 6.2 Winners Archive

* Accessible from Leaderboard admin page.
* Displays list of past quarters with top 10 standings, lock dates, and notes.
* Supports export to PDF/CSV for prize documentation.

### 6.3 Scheme Banner Editor

* Form fields: Scheme Title (short text), Reward Description (longer text), Active toggle.
* Saving updates the public leaderboard banner immediately when Active is true. If Active is false, the banner disappears from the public page.
* Keep a log of all scheme changes (timestamp + admin).

---

## 7. Catalogue Administration

### 7.1 Table View

* Columns: Title, File Type, Tags, Version, Status, Last Updated, Actions.
* Filters: tag pills, status toggles, and search box.

### 7.2 Uploading a Catalogue

1. Click "Upload New" → modal form.
2. Required fields: Title, File (PDF or ZIP ≤ 20 MB), at least one Tag.
3. Optional fields: Version label, Description (short), Active toggle (default true).
4. On save:
   * File uploads to storage and returns a downloadable URL.
   * Entry created with Active = true unless toggled off.
   * Success toast: "Catalogue uploaded successfully!"
   * Public page updates instantly (if Active).
   * "New/Updated" badge timer starts (30 days).

### 7.3 Editing a Catalogue

* Edit form allows changing metadata, toggling Active, and optionally replacing the file.
* If the file changes, restart the "New/Updated" timer and update Last Updated timestamp.
* Success message: "Catalogue updated."

### 7.4 Deleting a Catalogue

* Confirmation dialog warns that visitors will lose access and the file will be deleted from storage.
* After confirmation, remove the entry and show "Catalogue deleted."

### 7.5 Download Logs

* Optional table recording which partner or visitor downloaded each catalogue (for analytics). Entries include date/time and file name.

---

## 8. Notifications & Messages

Administrators choose the delivery channel (WhatsApp Business API, transactional email, or SMS). The wording below must remain consistent.

1. **Points approved**
   > 🎉 Congratulations! Your purchase of ₹{amount} has been approved. You earned {points} points. Current quarter total: {currentQuarterPoints}. Rank: #{rank}. Keep going! – Jirawala Axis

2. **Points rejected**
   > ❌ Points entry not approved. Reason: {rejectionReason}. Please contact us if you have questions. – Jirawala Axis

3. **Quarter winners** (sent to top three when quarter locked)
   > 🏆 You placed #{rank} in {quarterLabel}. Congratulations! Please contact us to collect your {reward}. – Jirawala Axis

4. **New catalogue uploaded**
   > 📚 New {tagList} catalogue "{title}" is now available for download in the partner portal. – Jirawala Axis

5. **Contact form submission to admin**
   *WhatsApp format:* `New quote request from {name or "Unknown"}. Phone: {phone}. City: {city}. Requirement: {requirement}. Message: {message or "(none)"}.`
   *Email format:* Subject "New quote request"; body listing the same details in bullet form.

Notifications should be logged with timestamp, recipient, message type, status (sent/failed), and retry information if applicable.

---

## 9. Data Persistence, Backups, and Logs

* All entities (company info, partners, point entries, catalogues, schemes, notifications) must persist across browser refreshes and server restarts. No data should reside only in memory.
* Automatic daily backup job exports the full database and stored files to secure storage. Admin can download the latest backup from the Settings page.
* "Export All Data" action generates a zip containing CSV exports of partners, points, catalogues, winners archive, and notifications.
* "Import Data" action lets admins restore from a previously exported package (admin must confirm overwrite).
* Activity log records: logins/logouts, partner add/edit/delete, point approvals/rejections, catalogue uploads/edits/deletes, scheme changes, quarter locks/resets, data exports/imports, and settings updates.

---

## 10. Settings Page

Settings is organised into tabs:

1. **Company Profile** – edit company name, tagline, about content, mission, supply list, service audiences, reasons to choose, contact details, business hours, Google Maps link, hero image, logo.
2. **Contact Channels** – configure phone, WhatsApp, email, and choose preferred channel for contact form notifications.
3. **Points & Rewards** – set points conversion rate (₹ amount per point), default quarter date ranges (if custom), scheme reward defaults.
4. **Media** – upload hero/portfolio default images and document accepted file types.
5. **Security** – change master password (requires current password + new password confirmation). Display last password update time.
6. **Data Management** – run backups, download exports, import data, and review backup history.
7. **Social Links** – update social media URLs shown on the public site footer.

Each save shows a success banner and writes an entry to the activity log.

---

## 11. Dashboard Statistics & Reports

* Dashboard (landing page after login) shows:
  * Total active partners count.
  * Current quarter points distributed (sum of approved entries in the active quarter).
  * Pending approvals count.
  * Top performer of the month (highest approved points in the current calendar month).
  * Recent activity feed (latest 10 log entries).
* Reports section provides quick exports:
  * Monthly points report (partner-wise summary).
  * Invoice approvals report.
  * Catalogue download stats.
  * Contact enquiries report.

---

## 12. Search & Export

* Global search bar (top of admin shell) can look up partners, invoices, catalogues, and notifications by keyword and jump directly to the record.
* Each module provides an Export button that respects current filters.

---

## 13. Error Handling & Edge Cases

* **Network or server failure** – show a red banner "Something went wrong. Please try again." and keep the form data so admin can retry.
* **Session expired while working** – redirect to login, show "Session expired. Please log in again." After login, return the user to the last page.
* **File upload failure** – specify the reason (e.g., "File exceeds 20 MB limit" or "Only PDF/ZIP allowed").
* **Duplicate invoice detection** – prevent save and show "Invoice number already exists for this partner."
* **Unsaved changes warning** – if the admin attempts to close a modal with unsaved edits, prompt "Discard changes?".
* **Accessibility** – all modals trap focus, buttons have accessible labels, and keyboard navigation works across the app.

---

## 14. Acceptance Checklist

Tick off each item before sign-off:

* [ ] All public CTAs (call, WhatsApp, email, maps, downloads) open the correct channels with real data.
* [ ] Portfolio obeys featured ordering, badge logic, filters, and search rules.
* [ ] Leaderboard reflects approved points instantly, handles ties, and shows/ hides scheme banner correctly.
* [ ] Catalogues download real files, hide inactive entries, and manage the 30-day "New" badge automatically.
* [ ] Podcasts embed the YouTube links provided by admin and sort newest first.
* [ ] Contact form validates phone/city, prevents duplicates, shows success feedback, and notifies admin.
* [ ] Admin login enforces correct password, lockout, and session persistence.
* [ ] Partner CRUD implements validations, badge automation, status toggles, export, and deletion confirmation.
* [ ] Points workflow supports pending/approve/reject, adjustments, duplicate prevention, and history drill-down.
* [ ] Quarter controls lock/unlock, snapshot, and reset points with confirmations and archives.
* [ ] Catalogue admin uploads, edits, deletes, and toggles visibility correctly.
* [ ] Notifications are sent for approvals, rejections, quarter wins, new catalogues, and contact forms.
* [ ] Settings tabs cover company info, contact channels, points conversion, media assets, password changes, social links, and backups.
* [ ] Activity log captures all admin actions, and backups/exports/imports work.
* [ ] Admin dashboard statistics and reports display accurate data.
* [ ] Mobile navigation and responsive layouts are fully usable across devices.

Delivering everything above means the portal is production-ready and no longer a "cardboard showroom."
