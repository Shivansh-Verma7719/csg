# Samara CSG - design rules

Version 1, 10-Dec-2026. The values are those of the Samara Capital Group brand manual of October 2026, restated for a screen. The live reference is the app’s `/design` page. The values are in `app/tokens.css`.

## Colour

| Name | Hex | Token | Use |
| --- | --- | --- | --- |
| Navy | `#17375E` | `--navy` | Titles, table headers, primary buttons, primary data |
| Orange | `#EF7E2D` | `--orange` | Emphasis only, about 3 percent of a screen |
| Ink | `#231F1F` | `--ink` | Body text |
| Slate | `#79797A` | `--slate` | Captions, footers, secondary labels |
| Silver | `#B9B9B9` | `--silver` | Control borders, inactive, placeholder |
| Line grey | `#D9D9D9` | `--line` | Rules, borders, dividers |
| Mist | `#F2F2F2` | `--mist` | Light panels |
| White | `#FFFFFF` | `--white` | Background |
| Steel | `#5B7FA6` | `--steel` | Second chart series |
| Sky | `#9DB3CC` | `--sky` | Third chart series |
| Navy tint | `#EDF1F6` | `--navy-tint` | Selected row, restricted or personal column |
| Positive | `#2E7D32` | `--positive` | Status, with a word beside it |
| Negative | `#C0392B` | `--negative` | Status, with a word beside it |

Orange is used for three things: the short rule above a page title, the underline of the active tab, and at most one key number in a row. It is never a button, never body text, never a fill behind white text.

## Type

Roboto only. Bold for titles and emphasis, Regular for the rest. Sentence case. Left-aligned. Nothing below 11 px.

| Role | Size | Weight | Colour |
| --- | --- | --- | --- |
| Page title | 24 px | Bold | Navy |
| Section heading | 17 px | Bold | Navy |
| Card heading | 14 px | Bold | Navy |
| Body | 13.5 px | Regular | Ink |
| Caption, hint | 12 px | Regular | Slate |
| Key number | 30 px | Bold | Navy, or orange for one |

## Logo

One master file, `prototype/samara_logo.png`. On white only, with clear space of half its height. Never redrawn, recoloured, stretched or placed on a colour. Header height 30 px; sign-in screen 54 px.

## Shape

Flat colour. No gradients, no shadows. Corner radius 4 px on cards and controls, 2 px on labels. Borders are 1 px line grey; a section opens with a 1.5 px navy rule.

## Components

| Component | Rule |
| --- | --- |
| Header | White, logo left, navigation in slate, active item navy with orange underline |
| Page head | Short orange rule, title, one line saying what the page is for |
| Key number | Navy top rule, bold number, bold label, one line of context. No box |
| Primary button | Navy fill, white bold. One a screen |
| Other buttons | White, silver border. Destructive is outlined in the negative colour |
| Tabs | Text only, orange underline when active |
| Status label | Small, flat. Positive and negative outlined, never filled |
| Access level | Edit (navy), View (navy tint), Masked (outline), Hidden (mist) |
| Banner | Mist or navy tint, 3 px left rule; orange rule for attention, negative for refusal |
| Table | Navy header row in white bold, hairline rules, navy rule under the last row, no zebra, figures right, bold only for totals |
| Icons | Line icons in the text colour, or none. No emoji |
| Footer | "Strictly Confidential. Not for Distribution." on every screen and export |

## One deliberate departure

The investor grid is a working sheet, not a table on a slide. It keeps faint vertical rules between columns, frozen left columns and a filter button on each header. Restricted and personal columns have a navy-tint cell and a small tag in the header.

## Numbers and words

| What | Write |
| --- | --- |
| Rupees | INR 500 Cr |
| Dollars | USD 2 Bn |
| Multiple | 3.5x |
| Negative | (5%) |
| Period | Q2 FY26, FY26E |
| Date on screen | 20-Oct-2026 |
| File name | Entity_Document_Audience_YYYY-MM-DD_vN |
| Names | Samara Capital Group (SCG), SCIPE, SCGTF |

## Adding a screen

Use the classes in `app.css`. Do not write a colour, a font or a size into a page; if a value is missing, add a token.
