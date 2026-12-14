# Samara CSG prototype

Version 2 handoff, migrated to Next.js. Strictly Confidential. Not for Distribution.

## Run locally

Use Node.js 22 or newer.

```sh
npm ci
npm run dev
```

Open `http://localhost:3000` and pick a persona. The top strip switches personas. **Reset demo** resets the saved browser data. Open `/design` for the Samara design reference.

`npm run build` creates the static site in `out/`. When serving the raw export with a file server, open `/design.html` for the design reference.

## Deploy on Vercel

Use the repository root as the project’s Root Directory. `vercel.json` builds the app and serves `out/`. Enable Deployment Protection for the internal demo. The built pages carry `noindex, nofollow`. When deploying from the CLI, `.vercelignore` excludes the original handoff prototype, screenshots and requirements files from the upload.

## How the code is laid out

| Path | What it holds |
| --- | --- |
| `app/` | Next.js routes, page metadata, and the original Samara style tokens and CSS |
| `src/prototype/demo.jsx` | Client-side session, navigation, persona and access rules, investor grid and its actions |
| `src/prototype/staff.jsx` | Home, investor card, tasks, campaigns, documents, access, audit log, MIS, users, and RM phone |
| `src/prototype/workbooks.jsx` | Excel and CSV dry run, import and undo, workbook export and restore, personal columns, and scripted follow-up |
| `src/prototype/portal.jsx` | Investor portal |
| `src/prototype/data.js` | Seeded dummy data |
| `src/prototype/snapshot.js` | Browser persistence format and Excel restore validation |
| `prototype/`, `screens/`, `SAMARA_CSG_PRD.md`, and the PRD PDF | Reference materials from the original handoff |

The demo keeps the original hash URLs. All data and actions run in the browser. The persona controls demonstrate how the roles work. Live authentication, mail and document services are simulated.

### Workbook restore

Sign in as either Super Admin. Go to **Import and export → Export everything**, enter a reason, and download the workbook. To restore it, use **Restore backup**, review the account counts, and confirm. The workbook’s **Restore snapshot** sheet supplies the data for a restore. The other sheets are readable exports that can be used separately.

## What is real and what is simulated

| Works for real in the browser | Simulated |
| --- | --- |
| Row scope and column access per persona | Sign-in (persona cards stand in for Microsoft 365) |
| Grid filters, sort, edit, saved views, add column | Sending mail (logged, not sent) |
| Personal columns and who sees them | Mail opens, replies, bounces |
| Excel and CSV import: reading the file, the check, the commit, the undo | Voice transcription (uses the browser's own, where present) |
| Grid export, full workbook export and restore | Watermarked PDF, document storage |
| Audit log of every action taken in the session | The server, the database, OTP |

## The data rule

Every name, company, email, number and note is invented. It stays that way.

- No real investor name, email, commitment or note goes into this prototype, a pilot, a test database, a screenshot or a repository.
- The pilot starts with 50 invented accounts across the two investor books. Use addresses ending in `.example` for demo uploads and edits.
- Real data is loaded only in production, by Sumeet and Samara's IT admin, into an account Samara owns.

## Design rules in short

Navy `#17375E` carries the page. Orange `#EF7E2D` is emphasis only: the rule above a title, the active tab, one number. Roboto. Sentence case. Flat: no gradients, no shadows. Tables have one navy header row and hairline rules. The logo is the master file, on white, never recoloured. Details in `DESIGN.md` and the running app’s `/design` page.

## What was asked, and where it is

| Ask | Where |
| --- | --- |
| Excel feel, two masters, header filters | Investors |
| Row access by RM and region, column access by role | Access; switch persona to see the effect |
| Restricted product column, switched on when ready | Add column; Access, Restricted columns |
| Only the two Super Admins can take data out | Export on the grid; Import and export |
| Audit of every change | Audit log; Field history on the investor card |
| Put Y against names for a trip, mail them | Investors, tick rows; Campaigns |
| A personal follow-up column, Y against some rows | Sign in as Riya; Investors, "+ Add column" |
| A customised mail to each from an agreed script | Header menu of the personal column, "Send follow-up to rows marked Y" |
| Upload through Excel with row and column rights | Import; Access, Upload rights |
| Whole database out to Excel and back into the demo | Import and export, Export everything and Restore backup |
| Voice update after a meeting | On the phone (as Riya) |
| Investor sees holdings and documents | Sign in as the investor |

## Not built yet

These came up in the working sessions and are not in the prototype.

- Outlook connection: mail sent from the person's mailbox, and mail with an investor filed on the timeline automatically.
- Distributors as their own entity: a distributor, its RMs and the underlying clients, with the fee attribution.
- Quarterly letter in one step to the full list with the firm name watermarked on each PDF. The campaign screen shows the flow; the PDF is not produced.
- Editing a script on screen by a Super Admin, with approval history.
- Scheduled full export to Samara storage.
- Real sign-in, a database and an API. See section 6 of the requirements.
