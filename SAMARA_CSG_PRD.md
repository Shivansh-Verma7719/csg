<img src="prototype/samara_logo.png" alt="Samara Capital" style="width:190px;margin:0 0 14pt 0">

# Client Solutions Group - Investor Platform

Product requirements - version 2 - 10-Dec-2026 - Strictly Confidential. Not for Distribution.

Prototype: https://main.de4eup66uzbd2.amplifyapp.com - invented data; every name, number and email is made up.

## What changed in this version

| Area | Version 1 (20-Oct-2026) | This version |
| --- | --- | --- |
| Look | Generic palette | Samara Capital Group brand: navy and orange, Roboto, flat tables, the master logo on white. A design file ships with the prototype (`design.html`, `tokens.css`) |
| Super Admin | One, the Chairman | Two: Sumeet Narang and Mudit Verma. Each is told when the other exports or changes access |
| Staff sign-in | Assumed Google Workspace | Samara's Microsoft 365 work accounts with their second factor |
| Personal columns | Not covered | A person keeps a working column of their own ("Nov 26 follow-up"), seen only by them on their own rows (3.4) |
| Follow-up mail | Campaign mail in BCC only | One mail to each person from an agreed script plus one personal line (3.4) |
| Data in | Import run by the System Admin | Excel or CSV upload by any permitted user, within row and column rights set by a Super Admin (3.5) |
| Data out | Grid export by Super Admin | Also the whole database as one Excel workbook that loads back in - no lock-in (3.6) |
| Hosting | AWS assumed | Open between Samara's Azure tenant and AWS; the design is kept portable (Section 6) |
| Pilot data | Not stated | Always invented, about 50 people. Real data is loaded only in production, by Sumeet and the IT admin |

## Executive summary

Samara's investor relationships live today in two Excel masters - one for India (SCIBD) and one for international (SCGBD) - held on OneDrive next to the deal, distribution and communication folders. The sheets work, which is exactly why the team should not be asked to give them up: filters, sorting, free-form notes, a Y against the names to pull into a trip. What Excel cannot do is the four things that now matter as the base grows from a few hundred names toward 2,000 covered investors and, over time, a lakh of smaller tickets: decide who sees which **rows** and which **columns**, record **who changed what and when**, stop a file from **leaving the building**, and let an investor **see their own position** without a person in the middle.

The proposal is a single system with three faces. The **team grid** keeps the Excel feel - two tabs for the two masters, Excel-style header filters, double-click to edit, add a column in seconds - but every cell carries an access level and every change is an audit line. The **phone** is the same system in the RM's pocket: a voice note the moment they step out of a meeting becomes a timeline entry, a date stamp and a directive. The **investor portal** is a mobile-plus-OTP sign-in that shows holdings across Samara funds in one number, opens documents with a per-person watermark, and routes any new interest straight to the RM as a task.

Control sits with the two Super Admins. Access is set in a table, not in code: a column such as "Emerging Leaders Fund" is created hidden, visible to them alone, and switched on for a role with a single click that itself is logged. No one except a Super Admin can export. Excel remains the way in and the way out: a file is uploaded within the uploader's rights, and the whole database can be taken out as one workbook at any time, so Samara is never tied to this system or to the people who built it.

The prototype linked above is clickable end to end with six personas (the two Super Admins, System Admin, Regional Head, RM, Investor). The sections below walk through what the team does today, the roles and access model, each screen, the journeys that cover the asks word for word, the data model, the architecture that gets to a lakh investors, and the build plan. Open decisions are listed at the end.

## 1. Today - the two masters on OneDrive

The India master has about 140 contacts over roughly 20 columns: serial, company, contact, title, location, group, relationship status, products held, commitment, acquisition source, reach-out flag, a personal-focus column, RM1/RM2, last update, next step, and a column per event or campaign (AIM '27, Fund IV interest). The international master has about 200 names with a different shape - GT/IP codes, first/middle/last name, city, country, potential - and a Y/YY column per trip (HK NOV '26, AIM '26, SuperReturn '26).

The working pattern is consistent and worth preserving: filter the sheet, put a Y against the names for a trip, pull their emails, send from Outlook. Update the row after the meeting. Add a column when a new fund is ready to be discussed. Five things break under load.

| Today | Why it stops working | Where it is fixed below |
| --- | --- | --- |
| One file, one access level - whoever has the file has every row and every column | An RM should see their 50, a regional head their 150; a focus column and a new product column should be invisible until a Super Admin says so | Section 2 - row scope and column access |
| "Last update" is a typed date; the note column is overwritten | No way to know who changed a commitment, when, and from what | Audit log, field history on the card (3.7, 3.11) |
| Download, copy, forward - anyone with the file can send it | Investor names and commitments are the firm's most sensitive data | Export only for Super Admins, watermarks, view logs (3.6, 3.9) |
| Updates happen "tonight" from memory | The RM is in the car after the meeting with the detail fresh | Voice note on the phone (3.12) |
| Investors ask the RM for their statement | One RM per 50 investors does not scale to 2,000 | Portal with mobile OTP (3.13) |

## 2. Roles and the access model

Five roles cover the people in the room and the people they serve. Every row belongs to a region and to an RM1 and RM2; every column has an access level per role; a per-person grant can override the role. That is the whole model, and it is set from a screen, not by a developer.

| Role | Who | Rows seen | Columns | Edit | Export |
| --- | --- | --- | --- | --- | --- |
| Super Admin | Sumeet Narang and Mudit Verma, and nobody else | All, plus a "my book" switch to see only their own rows | All, including restricted and personal ones | All cells, the access matrix, restricted-column switches, upload rights | Yes - a reason is asked, the other Super Admin is told, the audit log records rows and columns |
| System Admin | Samara's IT admin | All rows, for structure and support | Names, emails, mobiles, notes **masked**; commitment hidden | Users, imports, integrations; no investor data | No |
| Regional Head | One per region | Own region plus rows where an RM reporting to them is RM1 | No restricted columns; commitment view-only | Status, next step, trip flags, RM assignment within region | No |
| Relationship Manager | 30-40 India, 7-10 international at scale | Rows where they are RM1 or RM2 | No restricted columns; commitment and source view-only | Status, title, location, trip flags, next step, notes, voice updates | No |
| Investor | Signatory or CIO of the investing entity | Own holdings and documents only | Not applicable - portal, not grid | RSVP, interest in a product, queries | Documents open watermarked; download tracked |

Four access levels apply per column: **edit**, **view**, **masked** (the cell shows a shape, not the value - the System Admin sees that there is an email, not which one), **hidden** (the column does not exist for that role; it is not in the page and not in the response from the server). A column is marked **restricted** when it is hidden for every role but Super Admin; a Super Admin switches it on per role when the product is ready, and the switch is one audit line with a timestamp.

Worked example: Sumeet adds "Samara Capital Emerging Leaders Fund" as a Y/N column on the India master. It is created restricted - 142 rows, two readers. He marks Y against 18 names over a week. When the fund is ready to discuss, he opens Access control and flips the column to **view** for Regional Heads and **edit** for RMs. Both flips are logged; the RMs see the column on their next refresh with his 18 Ys already in place.

## 3. Screens

### 3.1 Sign in

Staff sign in with their Samara Microsoft 365 work account and its second factor, so there is no separate password to manage and a person who leaves Samara loses access the same day. Investors sign in with mobile and OTP. Sessions close after 30 minutes idle. No guest account is used in production. The prototype replaces this with persona cards so each view can be opened without credentials.

![Sign in](screens/01_login.png)

### 3.2 Super Admin home

One screen with what moved and what needs a decision: the universe count, the Super Admin's own book, rows with no touch in 90 days, open directives; live campaigns with sent, opened, replied and bounced; the last 48 hours of changes by anyone; the restricted-column switches; coverage by RM.

![Super Admin home](screens/02_chairman_home.png)

### 3.3 Investors - the grid

The two masters sit as two tabs. Headers behave like Excel: sort A-Z / Z-A, a search box, the tick-list of values with Select All and Blanks. Double-click edits a cell; the row's Last Update moves to today and the old and new value are logged. Frozen serial, company and name columns; a status bar with "N of M records found" and "X columns visible - Y hidden for your role"; saved views (AIM '27 = Y, no touch in 90 days, HK trip YY, bounced). A restricted column carries a tag in its header and a tinted cell; a campaign column a "list" tag.

![Grid - Super Admin](screens/03_grid_india_super.png)

![Excel-style header filter](screens/04_grid_filter.png)

Selecting rows opens the action bar: set a value on all selected (the "put Y against the ones I want" step), mail the selected from the system, follow up from a script, create a task. The same grid for an RM shows only her rows, no restricted columns, a faint watermark with her name and the date, and an Export button that records the attempt instead of producing a file.

![Grid - selected rows and actions](screens/06_grid_selected_actions.png)

A Super Admin adds a master column through a dialog, not a request to technology: name, type (text, Y/N, Y/YY, date, number, list), who may see it (restricted by default for a new product), and whether it is a campaign list.

![Add a column - Super Admin](screens/08_add_column_super.png)

### 3.4 Personal columns and follow-up

**The ask.** A person keeps a column of their own - "Nov 26 follow-up" - puts Y against 50 of their 100 accounts, and then mails each of those 50 a customised note from an agreed script. If the database has 2,000 names, the column must not appear on the other 1,900.

**How it works.** A personal column belongs to its owner. It appears only for the owner, and only on the rows of the owner's book; for every other user the header does not exist. The two Super Admins can read every personal column. The owner can share it with the team as view-only, or remove it. Whether Regional Heads and RMs may create personal columns at all is a switch held by the Super Admins. A personal column is never a change to the master.

![RM grid with her own column](screens/26_grid_rm_personal_column.png)

![Add a personal column](screens/27_rm_add_personal_column.png)

**Follow-up from a script.** From the column header the owner chooses "Send follow-up to rows marked Y". The script is picked from a short list whose wording a Super Admin has approved; the sender cannot change it. Against each person the sender may add one line that is only for that person. The preview shows the finished mail person by person. On send, each person gets their own mail from the sender's own mailbox - nobody is in BCC - and each mail is filed on that investor's timeline, with one audit line for the batch. Replies come back to the sender and are filed on the same timeline.

![Follow-up from an agreed script](screens/28_rm_follow_up_from_script.png)

| Question | Answer in the design |
| --- | --- |
| Does my column show on rows that are not mine | No. It exists only on the rows of the owner's book |
| Can another RM see it | No, unless the owner shares it with the team, and then view-only |
| Can the Super Admins see it | Yes, always |
| Can I change the script | No. One personal line per recipient; the wording is fixed by a Super Admin |
| Is the mail a mass mail | No. One mail per person, from the sender's mailbox, logged per investor |

![Personal columns - Super Admin view](screens/17_access_personal_columns.png)

### 3.5 Import from Excel

**The ask.** Data comes in through an Excel or CSV upload. Who may upload, on which rows and into which columns, is set in the admin screen.

**How it works.** The uploader chooses the book and the file. Email is the key that finds the investor. Only the columns present in the file are touched. The file is then checked - nothing is written - and the uploader sees four numbers: rows read, cells that will change, new investors, rows rejected. Each rejected row is listed with its Excel row number, the reason and what to do. A value in a column the uploader may not write is skipped and counted. Only then does the uploader confirm, and the import is written as one batch that can be undone.

![Import - choose the file](screens/21_import_choose_file.png)

![Import - the check for an RM](screens/29_rm_import_dry_run.png)

| Role | May upload | Rows | Columns | New investors | Rows per file |
| --- | --- | --- | --- | --- | --- |
| Super Admin | Yes | Every row | Every column | Yes | 10 lakh |
| System Admin | Yes | Every row | All except restricted ones | Yes | 10 lakh |
| Regional Head | Switch | Their region | Columns they may edit | Switch, off by default | 5,000 |
| Relationship Manager | Switch | Their own book | Columns they may edit | Switch, off by default | 1,000 |

![Upload rights](screens/18_access_upload_rights.png)

A downloadable template carries only the columns open to that user and an Instructions sheet with one line per column: whether it is required, what to enter and an example. Checks made on every file: the header row is intact, Email is present and not repeated, list values are from the list, dates and numbers are well formed, an RM name is a Samara user, the row is in the uploader's scope. A file above 10 lakh rows is a one-time load run by the technology team from the backend through the same checks, on a Super Admin's approval.

### 3.6 Export everything - no lock-in

**The ask.** "Finally it is an Excel sheet. Design it in a way that we are not stuck with someone forever." A Super Admin must be able to take the whole database out and load it somewhere else.

**How it works.** One button produces one Excel workbook with every table as a plain sheet, a header in row 1 and a Read me sheet that lists each sheet, its row count and its key. A reason is asked; the other Super Admin is told by mail; the audit log records it. The investor sheets load straight back through Import, which is the proof that the round trip works. For production the same workbook is also saved on a schedule to storage that Samara owns, so a copy exists even when nobody asks for one.

![Export everything](screens/23_export_everything.png)

| Sheet | What it holds |
| --- | --- |
| India SCIBD, International SCGBD | The two books, one row per person, every column including restricted and personal ones |
| People and roles, Column access, Upload rights | Who can sign in and what each role and person may see, edit and upload |
| Tasks, Interactions, Campaigns, Scripts and templates | Directives, the timeline of every investor, trips and letters with results, approved wording |
| Documents, Saved views | The register of documents and the saved filters |
| Import log, Audit log | Every file loaded; every sign-in, edit, view, export, access change and mail |

Three further commitments follow from the same ask. The database is standard PostgreSQL, readable by any tool. The code sits in a repository in Samara's own organisation. The cloud account, the domain and the mail identity belong to Samara, so access can be revoked by Samara at any time and nothing has to be migrated later.

### 3.7 Investor card

Everything about one relationship on one page: status chips, commitment across funds, interest in the next fund, interactions, open directives; a composer to log an update by voice or text with attendees and a next step; tabs for timeline, holdings and cross-sell pipeline, directives, field history (which cell changed, from what, to what, by whom), documents. Contact details are masked for roles without the right; a card opened outside one's scope is refused and logged.

![Investor card](screens/09_investor_card.png)

![Field history on the card](screens/10_investor_field_history.png)

### 3.8 Directives and tasks

"Meet him before 20 December, give the Fund 3B update and introduce the other products" is a directive: assigned to a person, tied to an investor, with a due date and a product. It appears on the RM's home and phone, is flagged when overdue, and closes only against a logged interaction. The portal creates tasks too: an investor who taps "I am interested" on Fund IV gives her RM a task with a two-day limit.

![Directives](screens/11_directives.png)

### 3.9 Campaigns, mail and documents

A campaign is a list column with a send history. Pick the Y and YY rows, choose a template (trip meeting request, quarterly letter, event invite), preview the merge for one recipient, send. Each mail is logged on the investor's timeline, bounces write "Bounced" back into the Potential column, opens and replies are counted per recipient. Mail goes out through the sender's Samara Outlook mailbox, and mail to and from an investor's address is filed on that investor's timeline, so the history does not depend on anyone's inbox.

A quarterly letter to 214 names goes in one step: "Dear" and the first name on each mail, the PDF attached with the recipient's firm name as a watermark on every page, opens tracked per person.

![Send from the system](screens/07_email_from_system.png)

![Campaign - HK trip](screens/12_campaign_hk_trip.png)

The document library mirrors the OneDrive folder tree; each document opens in the browser with the viewer's name, the date and "Strictly Confidential. Not for Distribution." rendered into the page, and a view log sits beside it. Download is a per-document grant.

![Document with watermark and view log](screens/13_document_watermark_views.png)

### 3.10 Access control

Six tabs, all editable by a Super Admin alone. **Column access** - the matrix of columns by role, per book, with a per-person exceptions button. **Row scope** - the rule per person (all, region, own book) shown as the live row count. **Restricted columns** - the switches with the date each was turned on and for whom. **Personal columns** - who may keep them, and the list of those that exist. **Upload rights** - the table in 3.5. **People and roles** - the user list; adding a person is a form, not a ticket.

![Column access matrix](screens/14_access_column_matrix.png)

![Restricted columns](screens/15_access_restricted_columns.png)

![Row scope](screens/16_access_row_scope.png)

### 3.11 Audit log

Append-only, searchable, filterable by action: sign-ins, cell edits with old and new value, access changes, imports and their undo, exports and blocked exports, document views, mails sent, directives created. The System Admin sees the same log with investor names masked.

![Audit log](screens/19_audit_log.png)

### 3.12 The phone

The RM's phone shows her book, her directives, and one button: log a meeting. Tap the mic, speak in Hindi or English, see the transcript, tick who was in the room, type the next step, save. Four things happen on save: a timeline entry marked "voice note", the row's Last Update moves to today, the next step becomes a directive, and one audit line records who, when, which investor, who attended.

![RM phone - voice note](screens/30_rm_phone_voice_note.png)

### 3.13 Investor portal

Mobile number, OTP, then the 80 percent screen: how am I doing across Samara funds, in one number and one plain sentence, followed by each fund with commitment, called, distributed, current value and multiple. New documents are the only thing that asks for attention - a capital call notice opens with the amount, date and bank details and a "confirm we will pay" button that tells the RM. Updates carry an RSVP that writes Y into the event column on the grid. "Explore" shows the products a Super Admin has made visible to investors, and "interested" creates an RM task. Queries go to the RM with a one-day limit and a reply visible in the portal.

![Portal - home](screens/36_portal_home.png)

![Portal - fund detail](screens/37_portal_fund.png)

![Portal - capital call notice](screens/38_portal_capital_call.png)

### 3.14 System Admin console

Samara's IT admin runs the system without reading investor data: users and roles, the import log, integrations (Microsoft 365 sign-in, Outlook, SMS OTP, speech-to-text, fund administrator feed), the error log, pending unmask requests, and a system view of uptime, sync status and error counts.

![System Admin console](screens/32_system_admin_console.png)

![Grid as System Admin - masked](screens/33_grid_admin_masked.png)

### 3.15 MIS - monthly and quarterly

The monthly and quarterly reviews read from the same tables: activity and coverage by RM (meetings, voice notes, rows touched, stale rows), pipeline by product and stage, acquisition by source and cross-sell conversion, data hygiene (bounced emails, missing mobiles, rows with no RM2), and system control (access changes, exports, blocked exports). Monthly and quarterly toggles; export as PDF for a Super Admin.

![MIS](screens/20_mis_board_pack.png)

## 4. Journeys

**Hong Kong trip, November 2026.** Sumeet opens the international tab, saved view "HK NOV '26 = YY". Selects all, Email selected, template "Trip - request for a meeting", preview shows the merge for the first name, Send. One "Email sent" line on each timeline; the campaign page shows opens and replies over the week; one bounce writes "Bounced" into Potential so the row is skipped next time.

**A directive after a call.** From an investor's card Sumeet taps "+ Directive": Riya, due 20-Dec-2026, "Fund 3B update and introduce Fund IV and Public Equity". Riya sees it on her phone that evening. She meets the investor, records a voice note in the car, ticks who attended, next step "send Fund IV teaser", saves. The directive closes against the interaction; Last Update moves; the audit log has the edit with her name.

**A restricted column.** Section 2's worked example - created hidden, 18 Ys, switched on per role when ready, every step logged.

**A November follow-up.** Riya adds a personal column "Nov 26 follow-up" and marks Y against 27 of her 54 investors. From the header she chooses the follow-up, picks the approved script "Follow-up after the quarterly letter", adds a line for 2 of them, checks the preview and sends. 27 separate mails leave her mailbox, 27 timelines carry the entry, and the audit log has one line: 27 mails, 2 with a personal line. Devika, her Regional Head, never sees the column.

**An RM updates her book from Excel.** Riya uploads a sheet of 11 rows. The check shows 4 cells to change on 4 investors. 4 rows are rejected: a list value that is not on the list, an investor who is not hers, a new investor she may not add, a row with no email. A value typed into a restricted column is skipped. She confirms; the 4 changes are written as one batch that she can undo.

**The whole database, out and back.** Mudit opens Import and export, gives the reason "quarterly copy for the Samara vault" and downloads one workbook of 14 sheets. Sumeet gets a mail. The India sheet from that workbook, uploaded again, shows nothing to change - the round trip is exact.

**A distributor-sourced investor.** A family trust came in through a distributor for SCGTF. The source stays on the row for the acquisition fee, and the distributor's own RM is held in the Distributor RM column; RM2 is set to a Samara RM with a directive to take over the relationship. When the investor taps "interested" in Fund IV on the portal, Fund IV Interest becomes H on the grid and the RM has a task.

**An investor and a capital call.** The investor receives an SMS, signs in with mobile and OTP, sees INR 6.8 Cr across two funds, opens Capital Call Notice #7 for Fund 3B and taps "Confirm we will pay". The RM gets the confirmation; the portal view and the confirmation are two audit lines.

## 5. Data model

Thirteen tables carry the whole system. The two masters map onto Organisation, Contact and Relationship; everything else is what Excel could not hold.

| Table | What it holds | Key fields |
| --- | --- | --- |
| Organisation | The investing entity or family group | name, group, type, country |
| Contact | A person at an organisation | name, title, email, mobile, city; masking flags |
| Relationship | One row of today's master - the thing the grid shows | organisation, primary contact, book, region, status, RM1, RM2, source, distributor RM, last_update, next_step, custom columns as JSON |
| ColumnDef | Every column that is not fixed | book, name, type, restricted, campaign, owner (for a personal column), shared with team |
| Holding | Commitment per fund per relationship | fund, commitment, called, distributed, NAV, as-of date; fed by the fund administrator |
| Interaction | Meeting, call, mail, voice note, document view, portal action | relationship, type, date, by, attendees, text, transcript |
| Task | Directive or follow-up | relationship, assignee, due, product, status, created_by, closed_against |
| Campaign | A list column with a send history | column, template, sends (recipient, sent, opened, replied, bounced) |
| Script | Approved wording for follow-ups and campaigns | name, subject, body, approved_by, approved_on |
| Document | Letters, notices, decks | fund, type, file, watermark rule, download grant; views |
| AccessGrant | The matrix, the exceptions and the upload rights | book, column, role or person, level, set_by, set_at |
| ImportBatch | One uploaded file | file, by, book, rows read, cells changed, added, rejected, undo set |
| AuditEvent | Append-only | ts, user, action, target, old, new, device |

Custom and personal columns live as typed JSON on Relationship with their definition in ColumnDef. This is what makes "add a column" a dialog rather than a schema change, while the fixed columns stay indexed and typed. A personal column is the same mechanism with an owner: the server returns it only to the owner, to the team if shared, and to the Super Admins.

## 6. Architecture - to a lakh investors

The investor count the system must plan for is two orders of magnitude above today, but the data volume stays small - a lakh relationships with a hundred interactions each is ten million rows, a modest PostgreSQL table. The design risks are elsewhere: access must be enforced in the database, not the screen; the portal must handle a burst when a capital call goes out; and nothing may rely on a file.

Where it is hosted is open (Section 9). Samara runs Microsoft 365 and has an Azure tenant; the alternative is AWS. Every choice below is a standard building block that exists on both, so the decision changes the name of the service and not the design.

| Layer | Choice | Why | Azure / AWS |
| --- | --- | --- | --- |
| Account | One subscription or account owned by Samara, used only by this system, in an India region | Access is revoked by Samara; the Client Solutions data shares nothing with other applications | Separate subscription and resource group / separate account |
| Database | Managed PostgreSQL with row-level security per role; JSON for custom columns | Row scope and column masking are enforced by the database on every query - a bug in a screen cannot leak a row | Database for PostgreSQL / Aurora PostgreSQL |
| Staff identity | Samara Microsoft 365 single sign-on with its second factor; 30-minute idle timeout | No new passwords; a leaver loses access the same day | Entra ID on both |
| Investor identity | Mobile and OTP | Investors have a phone, not a Samara account | Entra External ID or SMS gateway / Cognito |
| Application | One API for web and phone, as containers or serverless functions | One access check path; scales to the capital-call burst | App Service or Container Apps / Lambda or ECS |
| Web and phone | React app; the grid as a virtualised table; installable on the phone | 2,000 rows filter in the browser; a lakh paginates on the server with the same screen | Static Web Apps / Amplify |
| Mail | Microsoft Graph on the sender's Outlook mailbox | Mail leaves from the person, replies return to the person, and both are filed | Same on both |
| Voice | Audio to private storage, transcription by a managed speech service with Hindi-English support | The RM speaks how she speaks | AI Speech / Transcribe |
| Documents | Private storage, watermark rendered per request, short-lived signed links | A document leaves only with a name on it | Blob Storage / S3 |
| Secrets | Managed vault; nothing in code | Keys can be rotated without a release | Key Vault / Secrets Manager |
| Audit | Append-only table with no update or delete right for the application; nightly copy to storage | The log cannot be edited by the system that writes it | Same on both |
| Fund data | Nightly file or API from the fund administrator into Holding | Portal numbers are the administrator's, not re-keyed | Same on both |

The first-year load - 2,000 covered investors, 50 staff, a few hundred portal users - runs on the smallest tier of each of these. Nothing on this list has to be replaced to reach a lakh; capacity is a setting.

## 7. Governance and team

| Person | Role |
| --- | --- |
| Sumeet Narang | Sponsor. Super Admin. Decides scope in the weekly working session |
| Mudit Verma | Super Admin. With Sumeet, defines columns, rows and access |
| Ankit Goel | Design, architecture and build oversight; approves the architecture |
| Shivansh Verma | Builds and hosts the prototype, takes changes from the weekly session, shows each version |
| Sameer Kulkarni | Samara IT. System Admin role in production; sets up the hosting and the sign-in |
| Karan Mehrotra | Brand manual and Client Solutions inputs |
| Anchit Gupta | Review of scope and build with Ankit |

A working session of 1 to 2 hours every week between Sumeet and Shivansh reviews the running version and sets the changes for the next one.

## 8. Build plan

| Phase | Scope | Exit test |
| --- | --- | --- |
| 0 - Prototype in use | This prototype hosted with invented data and about 50 names; changes from the weekly session go in; hosting and architecture are settled in parallel | Sumeet and Mudit agree the columns, the access model and the screens |
| 1 - Grid with control | Database and sign-in; both books; grid with filters, edit, add column; row scope and column access; personal columns; Excel import and full export; audit log | A 5-user, 50-name pilot runs on invented data with real sign-in |
| 2 - Mail, card and phone | Outlook mail from the system, scripts and follow-up; investor card, timeline, directives; voice note; MIS | A trip and a quarterly letter are run from the system |
| 3 - Production | Hand-over to Samara; real data loaded by Sumeet and the IT admin through Import; the two Excel masters retired | The team works a full month without the Excel files |
| 4 - Portal and scale | Mobile OTP sign-in; holdings from the administrator feed; watermarked documents; capital call confirmation; distributor flows | The first capital call goes out through the portal |

The build team never sees real investor data. The pilot always runs on invented names. Real data enters only in phase 3, uploaded by Sumeet and the IT admin, into an account that Samara owns.

## 9. Open decisions

| Decision | Options |
| --- | --- |
| Cloud | A separate subscription in Samara's Azure tenant, or an AWS account owned by Samara. Sign-in is Microsoft 365 either way |
| Unit of the row | Today's India master is one row per contact; the international master mixes both. Proposal: one relationship per organisation, contacts underneath |
| Should RMs see commitment | Prototype: view-only for RM and Regional Head, hidden for System Admin |
| Personal columns for RMs | Prototype: allowed for Regional Heads and RMs, switch held by the Super Admins |
| Who may upload | Prototype: all four staff roles within their rights; RMs and Regional Heads cannot add new investors |
| Scripts | Who besides the two Super Admins may propose a script; whether a personal line is allowed on every script |
| Scheduled full export | Weekly or monthly, and to which Samara storage |
| Investor identity | Mobile OTP only, or mobile plus a one-time PAN or email check at first sign-in |
| Fund administrator feed | Which administrator, file or API, frequency |
| Who may unmask for System Admin | Super Admin approval per request (prototype), or a time-boxed support role |
