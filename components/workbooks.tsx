import type { ReactNode } from "react";
import type {
  CellValue,
  Column,
  ImportRecord,
  InvestorRow,
  Sheet,
  SheetDescription,
  SheetRow,
  UploadRights,
} from "../lib/models";
import type { WorkbookActions, DemoContext, DryRun, ImportState } from "./demo-context";
import { childrenOr, css, DemoSelect, keyed } from "./ui";
import XLSX from "../lib/vendor/sheetjs.cjs";
import {
  applySnapshot,
  isDemoEmail,
  readSnapshot,
  snapshotRows,
  snapshotSheet,
} from "../lib/snapshot";

export function installDataIO({
  $,
  A,
  PAGES,
  S,
  cellText,
  closeModal,
  colLevel,
  esc,
  isoToday,
  logAudit,
  me,
  mh,
  modal,
  nowStamp,
  otherSuper,
  page,
  render,
  role,
  rowName,
  saveBook,
  scopeRows,
  setUser,
  state,
  toast,
  uname,
}: DemoContext) {
  /* Samara Client Solutions - Excel in, Excel out; personal columns; follow-up from an agreed script.
     Asks from the 10-Dec working session:
     1. a person keeps his own follow-up column, marks Y, and mails each person from a fixed script
     2. data comes in through Excel / CSV, within the uploader's row and column rights
     3. a Super Admin can take the whole database out as one Excel workbook - no lock-in */

  // ---------------- upload rights ----------------
  const upRight = (): UploadRights => {
    const activeRole = role();
    return activeRole !== "INVESTOR"
      ? S.UPLOAD[activeRole]
      : {
          on: false,
          add: false,
          cols: "edit",
          rows: "",
          colText: "",
          max: 0,
        };
  };
  const norm = (s: unknown) =>
    String(s == null ? "" : s)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "");
  function mayUploadCol(c: Column) {
    if (c.system || c.key === "sno" || c.key === "email") return false; // email is the key, S.No. and Last Update belong to the system
    if (c.owner) return c.owner === me().id;
    const m = upRight().cols;
    return m === "all" ? true : m === "nonconf" ? !c.confidential : colLevel(c) === "edit";
  }
  const colRight = (c: Column) =>
    c.key === "email"
      ? ["key", "Key - finds the investor"]
      : c.system || c.key === "sno"
        ? ["no", "Kept by the system - skipped"]
        : mayUploadCol(c)
          ? ["yes", "You may upload"]
          : [
              "no",
              c.confidential
                ? "Restricted column - skipped"
                : c.owner
                  ? "Personal column of someone else - skipped"
                  : "Not open to your role - skipped",
            ];

  // ---------------- access screen: two tabs ----------------
  function personalTab(ro: boolean) {
    const cols = Object.values(S.DATASETS).flatMap((d) =>
      d.cols
        .filter((c) => c.owner)
        .map((c) => ({
          d,
          c,
        })),
    );
    return (
      <div className="grid2" style={css("grid-template-columns:1fr 1.5fr")}>
        <div className="card">
          <h3>Who may keep personal columns</h3>
          <p className="small muted" style={css("margin:0 0 6px")}>
            A personal column is a working column a person adds for their own use, such as "Nov 26
            follow-up" with a Y against the people to chase. It is not a change to the master.
          </p>{" "}
          {keyed(
            (["RH", "RM"] as const).map((r) => (
              <div className="conf-row">
                <div>
                  <b>{S.ROLE_NAME[r]}s</b>
                  <div className="muted small">May add a working column of their own</div>
                </div>
                <span></span>
                <button
                  className={"switch " + (S.SETTINGS.personalCols[r] ? "on" : "")}
                  disabled={ro}
                  onClick={() => {
                    A.setPersonal(r);
                  }}
                ></button>
              </div>
            )),
          )}{" "}
          <ul className="small" style={css("padding-left:16px;line-height:1.8;margin:10px 0 0")}>
            <li>
              It shows only for its owner, and only on the rows of the owner's book. On every other
              row it is not there.
            </li>
            <li>For every other user the header does not exist.</li>
            <li>The two Super Admins can read every personal column.</li>
            <li>
              The owner can share it with the team as view-only, send a follow-up from it, or remove
              it.
            </li>
          </ul>
        </div>
        <div className="card pad0">
          <table className="t">
            <tbody>
              <tr>
                <th>Column</th>
                <th>Book</th>
                <th>Owner</th>
                <th>Visible to</th>
                <th className="num">Rows marked</th>
                <th className="num">Rows in the owner's book</th>
                <th>Added</th>
              </tr>{" "}
              {childrenOr(
                keyed(
                  cols.map(({ d, c }) => (
                    <tr>
                      <td>
                        <b>{esc(c.label)}</b>
                      </td>
                      <td>{d.short}</td>
                      <td>{uname(c.owner)}</td>
                      <td>
                        {c.scope === "team"
                          ? "Owner, the team (view) and Super Admins"
                          : "Owner and Super Admins"}
                      </td>
                      <td className="num">{d.rows.filter((r) => r[c.key]).length}</td>
                      <td className="num">{scopeRows(d.key, S.USERS[c.owner ?? ""]).length}</td>
                      <td className="mono small">{c.created || ""}</td>
                    </tr>
                  )),
                ),
                <tr>
                  <td colSpan={7} className="muted">
                    No personal columns yet.
                  </td>
                </tr>,
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  }
  function uploadTab(ro: boolean) {
    return (
      <>
        <div className="card pad0">
          <table className="t">
            <tbody>
              <tr>
                <th>Role</th>
                <th>May upload a file</th>
                <th>On which rows</th>
                <th>Which columns</th>
                <th>May add new investors</th>
                <th className="num">Rows per file</th>
              </tr>{" "}
              {keyed(
                (["SUPER", "ADMIN", "RH", "RM"] as const).map((r) => {
                  const u = S.UPLOAD[r];
                  return (
                    <tr>
                      <td>
                        <b>{S.ROLE_NAME[r]}</b>
                      </td>
                      <td>
                        <button
                          className={"switch " + (u.on ? "on" : "")}
                          disabled={ro || u.fixed}
                          onClick={() => {
                            A.setUpload(r, "on");
                          }}
                        ></button>
                      </td>
                      <td>{u.rows}</td>
                      <td>{u.colText}</td>
                      <td>
                        <button
                          className={"switch " + (u.add ? "on" : "")}
                          disabled={ro || u.fixed}
                          onClick={() => {
                            A.setUpload(r, "add");
                          }}
                        ></button>
                      </td>
                      <td className="num">{u.max.toLocaleString("en-IN")}</td>
                    </tr>
                  );
                }),
              )}
            </tbody>
          </table>
        </div>
        <div className="banner blue" style={css("margin-top:12px")}>
          <div>
            <b>Example.</b>
            {
              " Riya uploads a sheet of 60 rows. 52 are investors in her book and are checked column by column; 8 belong to other RMs and are rejected with the row number; a value typed into a restricted column is skipped. She sees all of this in a dry run, and nothing is written until she confirms."
            }
          </div>
        </div>
        <div className="small muted">
          A file of up to 10 lakh rows goes through the upload screen. A larger one-time load is run
          by the technology team from the backend, through the same checks, on a Super Admin's
          approval.
        </div>
      </>
    );
  }

  // ---------------- file reading and the dry run ----------------
  const impState = (): ImportState =>
    state.imp ||
    (state.imp = {
      step: 1,
      ds: state.ds || "domestic",
      tab: "in",
      heads: [],
      map: [],
      body: [],
      rowNumbers: [],
    });
  function impSample() {
    const k = impState().ds,
      ds = S.DATASETS[k],
      dom = k === "domestic",
      scope = scopeRows(k);
    const heads = dom
      ? [
          "Email",
          "Company",
          "Name",
          "Job Title",
          "Location",
          "Next Step Date",
          "Fund IV Interest",
          "Emerging Leaders Fund",
          "Latest Note",
          "Fax",
        ]
      : [
          "Email",
          "Company",
          "First Name",
          "Last Name",
          "Job Title",
          "City",
          "Country",
          "POTENTIAL (H, M, L)",
          "Latest Note",
          "Fax",
        ];
    const byLabel = Object.fromEntries(ds.cols.map((c) => [c.label, c]));
    const line = (r: InvestorRow) => heads.map((h) => (byLabel[h] ? cellText(r, byLabel[h]) : ""));
    const set = (a: string[], h: string, v: string) => {
      a[heads.indexOf(h)] = v;
      return a;
    };
    const mine = scope.slice(0, 8).map(line);
    if (mine[0]) set(mine[0], "Job Title", "Group CIO");
    if (mine[1])
      set(mine[1], dom ? "Next Step Date" : "POTENTIAL (H, M, L)", dom ? "14-Nov-2026" : "H");
    if (mine[2]) set(mine[2], dom ? "Fund IV Interest" : "City", dom ? "H" : "Singapore");
    if (mine[3]) set(mine[3], dom ? "Fund IV Interest" : "POTENTIAL (H, M, L)", "X");
    if (mine[4])
      set(
        mine[4],
        "Latest Note",
        "Met on 18 Oct. Wants the Fund IV teaser before the first close.",
      );
    if (mine[5] && dom) set(mine[5], "Emerging Leaders Fund", "Y");
    const out = [heads, ...mine];
    const other = ds.rows.find((r) => !scope.includes(r));
    if (other) out.push(set(line(other), "Job Title", "Managing Trustee"));
    out.push(
      dom
        ? [
            "meera.kapadia@kapadiafamilyoffice.example",
            "Kapadia Family Office",
            "Meera Kapadia",
            "Principal",
            "Mumbai",
            "",
            "M",
            "",
            "Introduced by an existing investor",
            "",
          ]
        : [
            "erik.lindqvist@norrsken-pension.example",
            "Norrsken Pension",
            "Erik",
            "Lindqvist",
            "Head of Private Equity",
            "Stockholm",
            "Sweden",
            "M",
            "Met at SuperReturn",
            "",
          ],
    );
    out.push(
      set(
        heads.map(() => ""),
        "Company",
        "Row with no email",
      ),
    );
    return {
      name: `Sample - ${ds.short} updates.xlsx`,
      aoa: out,
    };
  }
  function impLoad(name: string, aoa: SheetRow[], firstRow = 1) {
    if (!upRight().on) return;
    const I = impState(),
      ds = S.DATASETS[I.ds];
    const nonblank = aoa
      .map((cells, index) => ({ cells, number: firstRow + index }))
      .filter(({ cells }) => cells.some((value) => String(value ?? "").trim()));
    aoa = nonblank.map((row) => row.cells);
    const heads = (aoa[0] || []).map((h) => String(h).trim());
    const byNorm: Record<string, Column> = {};
    ds.cols.forEach((c) => {
      byNorm[norm(c.label)] = c;
      byNorm[norm(c.key)] = c;
    });
    const map = heads.map((h) => byNorm[norm(h.replace(/\s*\[personal.*$/, ""))] || null);
    I.file = name;
    I.heads = heads;
    I.map = map;
    I.body = aoa.slice(1);
    I.rowNumbers = nonblank.slice(1).map((row) => row.number);
    I.err = "";
    const right = upRight();
    if (!heads.length || !I.body.length)
      I.err = "The file is empty - no data rows found under the header row. Nothing was imported.";
    else if (!map.some((c) => c && c.key === "email"))
      I.err = `The file has no Email column. Email is how a row in the file is matched to an investor. Columns found: ${heads.slice(0, 8).join(", ")}. Download the template from this screen, keep its header row as it is, and upload again. Nothing was imported.`;
    else if (I.body.length > right.max)
      I.err = `The file has ${I.body.length.toLocaleString("en-IN")} rows. Your role can upload up to ${right.max.toLocaleString("en-IN")} rows in one file. Split the file, or ask a Super Admin to load it. Nothing was imported.`;
    if (I.err) {
      I.step = 1;
      logAudit("Import rejected", name, I.err);
      return render();
    }
    impDry();
    I.step = 2;
    render();
  }
  function impDry() {
    const I = impState(),
      ds = S.DATASETS[I.ds],
      dom = I.ds === "domestic",
      scope = new Set(scopeRows(I.ds)),
      right = upRight();
    const byEmail = Object.create(null);
    ds.rows.forEach((r) => {
      if (r.email) byEmail[r.email.toLowerCase()] = r;
    });
    const ei = I.map.findIndex((c) => c && c.key === "email");
    const seen = Object.create(null);
    const D: DryRun = (I.dry = {
      changes: [],
      adds: [],
      rejects: [],
      skipped: {},
      unchanged: 0,
      rowsChanged: 0,
    });
    const users = Object.values(S.USERS).filter((u) => u.role !== "INVESTOR");
    const check = (c: Column, v: string): [CellValue | null, string?] => {
      // returns [storedValue, error]
      if (c.type === "yn") {
        const x = v.toUpperCase();
        return ["", "Y", "YY", "N"].includes(x)
          ? [x]
          : [null, `${c.label} must be Y, YY, N or blank - found "${v}"`];
      }
      if (c.type === "select")
        return v === "" || c.options?.includes(v)
          ? [v]
          : [
              null,
              `${c.label} must be one of ${(c.options ?? []).filter(Boolean).join(", ")} - found "${v}"`,
            ];
      if (c.type === "num")
        return v === "" || Number.isFinite(Number(v))
          ? [v === "" ? "" : +v]
          : [null, `${c.label} must be a number - found "${v}"`];
      if (c.type === "date")
        return v === "" || /^\d{2}-[A-Za-z]{3}-\d{4}$/.test(v)
          ? [v]
          : [null, `${c.label} must look like 20-Dec-2026 - found "${v}"`];
      if (c.type === "user") {
        const u = users.find((x) => x.name.toLowerCase() === v.toLowerCase());
        return v === ""
          ? [""]
          : u
            ? [u.id]
            : [null, `${c.label} must be a Samara user - "${v}" is not one`];
      }
      return [v];
    };
    I.body.forEach((line, i) => {
      const xl = I.rowNumbers[i],
        email = String(line[ei] == null ? "" : line[ei]).trim(),
        key = email.toLowerCase();
      const who =
        email || String(line[I.map.findIndex((c) => c && c.key === "company")] || "(no company)");
      if (!email)
        return D.rejects.push({
          xl,
          who,
          why: "Email is blank. Every row needs the investor's email to be matched.",
        });
      if (!isDemoEmail(email))
        return D.rejects.push({
          xl,
          who: "Email outside the dummy domain",
          why: "Use an invented email address ending in .example.",
        });
      if (seen[key])
        return D.rejects.push({
          xl,
          who,
          why: `Same email as row ${seen[key]}. Keep one row per person.`,
        });
      seen[key] = xl;
      const row = byEmail[key];
      if (row && !scope.has(row))
        return D.rejects.push({
          xl,
          who,
          why: "This investor is not in your rows. You can upload only for investors you cover.",
        });
      if (!row && !right.add)
        return D.rejects.push({
          xl,
          who,
          why: "New investor. Your role can update investors but cannot add one. Ask a Super Admin or the System Admin.",
        });
      const cells: DryRun["adds"][number]["cells"] = [],
        skip: Column[] = [];
      let bad = "";
      I.map.forEach((c, j) => {
        if (!c || c.key === "email" || bad) return;
        const v = String(line[j] == null ? "" : line[j]).trim();
        const old = row ? cellText(row, c) : "";
        if (old === v || (c.type === "num" && old !== "" && v !== "" && Number(old) === Number(v)))
          return;
        if (!mayUploadCol(c)) return skip.push(c);
        const [val, err] = check(c, v);
        if (val === null) {
          bad = err ?? "Invalid value";
          return;
        }
        cells.push({
          c,
          old,
          val,
          show: c.type === "user" ? uname(String(val)) : String(val),
        });
      });
      if (bad)
        return D.rejects.push({
          xl,
          who,
          why: bad + ". Correct the cell and upload the row again.",
        });
      skip.forEach((c) => {
        const s = (D.skipped[c.label] = D.skipped[c.label] || {
          n: 0,
          why: colRight(c)[1],
        });
        s.n++;
      });
      if (!row) {
        const has = (k: string) => cells.some((x) => x.c.key === k && x.val !== "");
        if (!has("company") || !(dom ? has("name") : has("first") && has("last")))
          return D.rejects.push({
            xl,
            who,
            why: `A new investor needs Company and ${dom ? "Name" : "First Name and Last Name"}.`,
          });
        return D.adds.push({
          xl,
          email,
          cells,
        });
      }
      if (!cells.length) return D.unchanged++;
      D.rowsChanged++;
      cells.forEach((x) =>
        D.changes.push({
          xl,
          row,
          c: x.c,
          old: x.old,
          val: x.val,
          show: x.show,
        }),
      );
    });
  }
  Object.assign(A, {
    setPersonal(r) {
      const o = S.SETTINGS.personalCols[r];
      S.SETTINGS.personalCols[r] = !o;
      logAudit(
        "Access change",
        "Personal columns: " + S.ROLE_NAME[r],
        "May add a personal column",
        o ? "Yes" : "No",
        o ? "No" : "Yes",
      );
      render();
    },
    setUpload(r, k) {
      const u = S.UPLOAD[r],
        o = u[k];
      u[k] = !o;
      logAudit(
        "Access change",
        "Upload rights: " + S.ROLE_NAME[r],
        k === "on" ? "May upload a file" : "May add new investors",
        o ? "Yes" : "No",
        o ? "No" : "Yes",
      );
      render();
    },
    impTab(t) {
      impState().tab = t;
      render();
    },
    impDs(k) {
      const I = impState();
      I.ds = k;
      I.step = 1;
      I.err = "";
      render();
    },
    impBack() {
      const I = impState();
      I.step = 1;
      I.err = "";
      render();
    },
    impUseSample() {
      const s = impSample();
      impLoad(s.name, s.aoa);
    },
    async impFile(input) {
      const file = input.files?.[0];
      if (!file || !upRight().on) return;
      const I = impState();
      const user = me().id;
      const book = I.ds;
      const request = Symbol();
      I.fileRequest = request;
      const active = () =>
        me()?.id === user &&
        state.imp === I &&
        I.ds === book &&
        I.fileRequest === request &&
        I.tab === "in";
      try {
        const buffer = await file.arrayBuffer();
        if (!active()) return;
        const workbook = XLSX.read(buffer, { type: "array" });
        const preferred = book === "domestic" ? /scibd|india/i : /scgbd|international/i;
        const name =
          workbook.SheetNames.find((sheet) => preferred.test(sheet)) ?? workbook.SheetNames[0];
        const sheet = workbook.Sheets[name];
        const firstRow = sheet["!ref"] ? XLSX.utils.decode_range(sheet["!ref"]).s.r + 1 : 1;
        impLoad(
          file.name + (workbook.SheetNames.length > 1 ? " (sheet: " + name + ")" : ""),
          XLSX.utils.sheet_to_json(sheet, { header: 1, defval: "", raw: false, blankrows: true }),
          firstRow,
        );
      } catch {
        if (!active()) return;
        I.err = "The file could not be read. Upload an Excel workbook (.xlsx) or a CSV file.";
        render();
      }
    },
    impTemplate() {
      const I = impState(),
        ds = S.DATASETS[I.ds];
      const cols = ds.cols.filter((c) => c.key === "email" || mayUploadCol(c));
      cols.sort((a, b) => Number(b.key === "email") - Number(a.key === "email"));
      const eg = (c: Column) =>
        c.key === "email"
          ? "nandini@vasudhatrust.example"
          : c.type === "yn"
            ? "Y"
            : c.type === "select"
              ? (c.options?.find(Boolean) ?? "")
              : c.type === "num"
                ? "7.5"
                : c.type === "date"
                  ? "20-Dec-2026"
                  : c.type === "user"
                    ? "Riya Mehta"
                    : c.key === "mobile"
                      ? "+91 98XXX 41207"
                      : "Text";
      const how = (c: Column) =>
        c.key === "email"
          ? "The investor's email. It finds the row; it is not changed by an upload."
          : c.type === "yn"
            ? "Y, YY, N or blank"
            : c.type === "select"
              ? "One of: " + (c.options ?? []).filter(Boolean).join(", ")
              : c.type === "num"
                ? "A number, no commas"
                : c.type === "date"
                  ? "Date as DD-Mon-YYYY"
                  : c.type === "user"
                    ? "Full name of a Samara user"
                    : c.note || "Free text";
      saveBook(
        [
          ["Data", [cols.map((c) => c.label)]],
          [
            "Instructions",
            [["Column", "Required", "What to enter", "Example"]]
              .concat(
                cols.map((c) => [c.label, c.key === "email" ? "Yes" : "Optional", how(c), eg(c)]),
              )
              .concat([
                [],
                [
                  'Keep the header row as it is. A blank cell is read as "make this blank", so remove the columns you do not want to touch.',
                ],
              ]),
          ],
        ],
        `SCG_${I.ds === "domestic" ? "SCIBD" : "SCGBD"}-Upload-Template_Internal_${isoToday()}_v1.xlsx`,
      );
      logAudit(
        "Template downloaded",
        ds.short,
        `${cols.length} columns open to ${S.ROLE_NAME[role()]}`,
      );
    },
    impCommit() {
      if (!upRight().on || impState().step !== 2) return;
      impDry();
      const I = impState(),
        ds = S.DATASETS[I.ds],
        D = I.dry,
        dom = I.ds === "domestic";
      if (!D || !I.file) return;
      const undo: NonNullable<ImportRecord["undo"]> = {
        cells: [],
        added: [],
      };
      D.changes.forEach((x) => {
        undo.cells.push([x.row.id, x.c.key, x.row[x.c.key]]);
        if (x.row.lastUpdateDays !== 0)
          undo.cells.push(
            [x.row.id, "lastUpdate", x.row.lastUpdate],
            [x.row.id, "lastUpdateDays", x.row.lastUpdateDays],
          );
        x.row[x.c.key] = x.val;
        x.row.lastUpdate = S.fmt(S.TODAY);
        x.row.lastUpdateDays = 0;
      });
      D.adds.forEach((a) => {
        const sno = Math.max(...ds.rows.map((r) => r.sno)) + 1;
        const r: InvestorRow = {
          company: "",
          name: "",
          region: "",
          id: (dom ? "D" : "I") + "n" + Date.now() + sno,
          sno,
          email: a.email,
          lastUpdate: S.fmt(S.TODAY),
          lastUpdateDays: 0,
          rm1: role() === "RM" ? me().id : "",
          rm2: "",
          status: "Prospect",
        };
        ds.cols.forEach((c) => {
          if (r[c.key] === undefined) r[c.key] = "";
        });
        a.cells.forEach((x) => (r[x.c.key] = x.val));
        if (dom) r.region = S.CITY_REGION[r.location ?? ""] || "";
        else {
          r.region = "International";
          r.name = r.first + " " + r.last;
        }
        ds.rows.push(r);
        undo.added.push(r.id);
      });
      const id = "IMP-" + String(S.IMPORTS.length + 1).padStart(4, "0");
      S.IMPORTS.unshift({
        id,
        when: nowStamp(),
        by: me().id,
        ds: I.ds,
        file: I.file,
        read: I.body.length,
        changed: D.changes.length,
        added: D.adds.length,
        rejected: D.rejects.length,
        note: Object.keys(D.skipped).length
          ? "Skipped columns: " + Object.keys(D.skipped).join(", ")
          : "",
        undo,
      });
      logAudit(
        "Import",
        I.file,
        `${id}: ${D.changes.length} cells changed on ${D.rowsChanged} investors, ${D.adds.length} investors added, ${D.rejects.length} rows rejected, ${Object.values(D.skipped).reduce((a, s) => a + s.n, 0)} cells skipped for column rights`,
      );
      I.step = 3;
      I.last = id;
      render();
    },
    impUndo(id) {
      const im = S.IMPORTS.find((x) => x.id === id);
      if (!im || !im.undo || im.undone || (role() !== "SUPER" && im.by !== me().id)) return;
      const ds = S.DATASETS[im.ds];
      const undo = im.undo;
      undo.cells.forEach(([rid, k, v]) => {
        const r = ds.rows.find((x) => x.id === rid);
        if (r) r[k] = v;
      });
      ds.rows = ds.rows.filter((r) => !undo.added.includes(r.id));
      im.undone = true;
      logAudit(
        "Import undone",
        im.file,
        `${id}: ${im.changed} cells put back, ${im.added} added investors removed`,
      );
      toast(
        <>
          <b>{id}</b>
          {" undone as one batch. The audit log keeps both the import and the undo."}
        </>,
      );
      render();
    },
    fullExport() {
      if (role() !== "SUPER") return;
      const why = $("#fxr").value.trim();
      if (!why)
        return toast(
          "Give the reason for the export. It goes to the audit log and to the other Super Admin.",
        );
      const sheets = fullBook(why);
      sheets.push([snapshotSheet, snapshotRows(S)]);
      saveBook(sheets, `SCG_CSG-Full-Export_StrictlyConfidential_${isoToday()}_v1.xlsx`);
      logAudit(
        "Full export",
        "Whole database",
        `${sheets.length} sheets, ${Object.keys(S.DATASETS).length} investor books, every column. Reason: ${why}. ${otherSuper()} notified.`,
      );
      toast(
        <>
          {"The whole database is in one Excel workbook. "}
          <b>{otherSuper()}</b>
          {" has been told, with your reason."}
        </>,
        6000,
      );
      render();
    },
    async loadRestore(input) {
      const file = input.files?.[0];
      if (!file || role() !== "SUPER") return;
      const I = impState();
      const user = me().id;
      delete I.backup;
      delete I.restoreError;
      const request = Symbol();
      I.restoreRequest = request;
      const active = () =>
        role() === "SUPER" &&
        me().id === user &&
        state.imp === I &&
        I.tab === "restore" &&
        I.restoreRequest === request;
      try {
        const bytes = await file.arrayBuffer();
        if (!active()) return;
        const workbook = XLSX.read(bytes, { type: "array" });
        const sheet = workbook.Sheets[snapshotSheet];
        const rows = sheet ? XLSX.utils.sheet_to_json(sheet, { header: 1, raw: true }) : [];
        const saved = readSnapshot(rows, user, S);
        I.backup = { name: file.name, saved };
      } catch (error) {
        if (!active()) return;
        I.restoreError = error instanceof Error ? error.message : "The workbook could not be read.";
      }
      if (active()) render();
    },
    restoreWorkbook() {
      const backup = impState().backup;
      if (role() !== "SUPER" || !backup) return;
      if (!confirm("Replace the demo data in this browser with the selected backup?")) return;
      const user = me().id;
      applySnapshot(S, backup.saved);
      setUser(user);
      logAudit("Full restore", "Whole database", "Restored from " + backup.name);
      impState().tab = "restore";
      toast("The demo data was restored from the workbook.");
      render();
    },
    // ---------- follow-up from an agreed script ----------
    followUp(key) {
      const ds = S.DATASETS[state.ds];
      const col = key ? ds.cols.find((c) => c.key === key) : null;
      if (key && col?.owner !== me().id) return;
      let rows = col
        ? scopeRows(state.ds).filter((r) => ["Y", "YY"].includes(String(r[col.key])))
        : scopeRows(state.ds).filter((r) => state.sel.has(r.id));
      if (!rows.length)
        return toast(
          col ? (
            <>
              {"No row is marked Y in "}
              <b>{esc(col.label)}</b>
              {' yet. Double-click a cell, or tick rows and use "Set a column value".'}
            </>
          ) : (
            "Tick the rows first."
          ),
        );
      const bounced = rows.filter((r) => r.potential === "Bounced").length;
      rows = rows.filter((r) => r.potential !== "Bounced");
      const eg = [
        "It was good to see you at the Mumbai meet last month.",
        "I hope the January allocation review is on track.",
      ];
      state.fu = {
        key,
        label: col ? col.label : "",
        ids: rows.map((r) => r.id),
        script: "S1",
        at: rows[0].id,
        lines: Object.fromEntries(rows.slice(0, 2).map((r, i) => [r.id, eg[i]])),
        bounced,
      };
      const sc = S.SCRIPTS[0];
      const sup = role() === "SUPER";
      modal(
        <>
          {mh(
            "Follow-up from an agreed script",
            `${rows.length} people ${col ? 'marked Y in "' + esc(col.label) + '"' : "selected"}. One mail to each person from your own mailbox - nobody is in BCC. The script is fixed; you add one line for each person.`,
          )}
          {
            <>
              <div className="mb">
                <div className="frow">
                  <div className="field">
                    <label>Script</label>
                    <DemoSelect
                      onChange={(event) => {
                        A.fuScript(event.currentTarget.value);
                      }}
                    >
                      {keyed(S.SCRIPTS.map((x) => <option value={x.id}>{esc(x.name)}</option>))}
                    </DemoSelect>
                    <div className="hint" id="fuhint"></div>
                  </div>
                  <div className="field">
                    <label>From</label>
                    <input defaultValue={me().name + " <" + me().email + ">"} readOnly={true} />
                    <div className="hint">
                      Sent from your Outlook mailbox, so replies come back to you and are filed on
                      the investor's timeline.
                    </div>
                  </div>
                </div>
                <div className="recip">
                  <div>
                    <div className="field" style={css("margin-bottom:6px")}>
                      <label>People, and a line only for each</label>
                    </div>
                    <div className="list">
                      {keyed(
                        rows.map((r) => (
                          <div
                            className={"r " + (r.id === rows[0].id ? "on" : "")}
                            data-id={r.id}
                            onClick={() => {
                              A.fuAt(r.id);
                            }}
                          >
                            <b>{esc(rowName(r))}</b>{" "}
                            <span className="muted small">{esc(r.company)}</span>
                            <input
                              placeholder={
                                "A line only for " + esc(rowName(r).split(" ")[0]) + " (optional)"
                              }
                              defaultValue={esc(state.fu?.lines[r.id] || "")}
                              onFocus={() => {
                                A.fuAt(r.id);
                              }}
                              onInput={(event) => {
                                A.fuLine(r.id, event.currentTarget.value);
                              }}
                            />
                          </div>
                        )),
                      )}
                    </div>
                  </div>
                  <div>
                    <div className="field">
                      <label>Subject</label>
                      <input id="fusub" readOnly={true} />
                    </div>
                    <div className="field" style={css("margin-bottom:6px")}>
                      <label id="fufor">Preview</label>
                    </div>
                    <div className="mailprev" id="fuprev"></div>
                    <div className="hint" style={css("margin-top:6px")}>
                      {sup
                        ? "As a Super Admin you can change the wording of a script under Campaigns. A change applies to everyone who uses it."
                        : "The wording between the greeting and the sign-off is fixed by a Super Admin. Your own line goes in above it."}
                    </div>
                  </div>
                </div>{" "}
                {bounced ? (
                  <div className="banner gold" style={css("margin:12px 0 0")}>
                    <div>
                      {bounced}
                      {" address"}
                      {bounced > 1 ? "es" : ""}
                      {" marked Bounced left out. Fix the email in the grid first."}
                    </div>
                  </div>
                ) : (
                  ""
                )}
              </div>
              <div className="mf">
                <span
                  className="small muted"
                  id="fucount"
                  style={css("margin-right:auto;align-self:center")}
                ></span>
                <button
                  className="btn"
                  onClick={() => {
                    closeModal();
                  }}
                >
                  Cancel
                </button>
                <button
                  className="btn"
                  onClick={() => {
                    toast(
                      <>
                        Test copy of the selected mail sent to <b>{me().email}</b>.
                      </>,
                    );
                  }}
                >
                  Send a test to me
                </button>
                <button
                  className="btn primary"
                  onClick={() => {
                    A.fuSend();
                  }}
                >
                  {"Send "}
                  {rows.length}
                  {" follow-ups"}
                </button>
              </div>
            </>
          }
        </>,
        {
          wide: true,
        },
      );
      A.fuShow();
    },
    fuMerge(r) {
      const F = state.fu,
        sc = S.SCRIPTS.find((x) => x.id === F?.script) ?? S.SCRIPTS[0],
        line = (F?.lines[r.id] || "").trim();
      const m = (s: string) =>
        s
          .replace("{{personal_line}}\n\n", line ? line + "\n\n" : "")
          .replace(/{{first_name}}/g, rowName(r).split(" ")[0])
          .replace(/{{company}}/g, r.company)
          .replace(/{{sender_name}}/g, me().name)
          .replace(/{{fund}}/g, "SCGTF")
          .replace(/{{quarter}}/g, "Q2 FY27");
      return {
        subject: m(sc.subject),
        body: m(sc.body),
      };
    },
    fuShow() {
      const F = state.fu;
      if (!F) return;
      const sc = S.SCRIPTS.find((x) => x.id === F.script);
      const r = S.DATASETS[state.ds].rows.find((x) => x.id === F.at);
      if (!sc || !r) return;
      const mm = A.fuMerge(r);
      $("#fusub").value = mm.subject;
      $("#fuprev").textContent = mm.body;
      $("#fufor").textContent =
        `Preview for ${rowName(r)} - ${F.ids.indexOf(F.at) + 1} of ${F.ids.length}`;
      $("#fuhint").textContent =
        `Approved by ${uname(sc.by)} on ${sc.on}. Only a Super Admin can change the wording.`;
      $("#fucount").textContent =
        `${F.ids.filter((i) => (F.lines[i] || "").trim()).length} of ${F.ids.length} have a line of their own`;
    },
    fuAt(id) {
      if (!state.fu) return;
      state.fu.at = id;
      document
        .querySelectorAll<HTMLElement>(".recip .r")
        .forEach((e) => e.classList.toggle("on", e.dataset.id === id));
      A.fuShow();
    },
    fuLine(id, v) {
      if (!state.fu) return;
      state.fu.lines[id] = v;
      A.fuShow();
    },
    fuScript(id) {
      if (!state.fu) return;
      state.fu.script = id;
      A.fuShow();
    },
    fuSend() {
      const F = state.fu;
      if (!F) return;
      const ds = S.DATASETS[state.ds];
      const sc = S.SCRIPTS.find((x) => x.id === F.script);
      if (!sc) return;
      const own = F.ids.filter((i) => (F.lines[i] || "").trim()).length;
      F.ids.forEach((id) => {
        const r = ds.rows.find((x) => x.id === id);
        if (!r) return;
        (S.INTERACTIONS[id] = S.INTERACTIONS[id] || []).unshift({
          date: S.fmt(S.TODAY),
          by: me().id,
          type: "Email",
          text: `Follow-up sent: ${A.fuMerge(r).subject}${(F.lines[id] || "").trim() ? " - with a personal line" : ""}`,
          system: true,
        });
        r.lastUpdate = S.fmt(S.TODAY);
        r.lastUpdateDays = 0;
      });
      logAudit(
        "Follow-up sent",
        ds.short,
        `${F.ids.length} individual mails from script "${sc.name}", ${own} with a personal line.${F.label ? " Column: " + F.label : ""}`,
      );
      closeModal();
      state.sel = new Set();
      toast(
        <>
          <b>{F.ids.length}</b>
          {
            " follow-ups queued, one mail per person. Each is on the investor's timeline; replies will be filed there too."
          }
        </>,
        6000,
      );
      render();
    },
  } satisfies WorkbookActions);

  // ---------------- the whole database as one workbook ----------------
  function fullBook(why: string): Sheet[] {
    const book = (d: { cols: Column[]; rows: InvestorRow[] }): SheetRow[] =>
      (
        [
          ["Row id"].concat(
            d.cols.map((c) => c.label + (c.owner ? " [personal - " + uname(c.owner) + "]" : "")),
          ),
        ] as SheetRow[]
      ).concat(
        d.rows.map((r) => [
          r.id,
          ...d.cols.map((c) =>
            c.type === "num" && r[c.key] !== "" && r[c.key] != null
              ? Number(r[c.key])
              : cellText(r, c),
          ),
        ]),
      );
    const inv = (id: string) => {
      for (const d of Object.values(S.DATASETS)) {
        const r = d.rows.find((x) => x.id === id);
        if (r) return rowName(r) + " - " + r.company;
      }
      return "";
    };
    const T: SheetDescription[] = [
      [
        "India SCIBD",
        book(S.DATASETS.domestic),
        "The India book. One row per person, every column including restricted and personal ones.",
        "Row id, Email",
      ],
      [
        "International SCGBD",
        book(S.DATASETS.intl),
        "The international book. One row per person, every column.",
        "Row id, Email",
      ],
      [
        "People and roles",
        [["User id", "Name", "Role", "Title", "Region", "Email", "Reports to"]].concat(
          Object.values(S.USERS).map((u) => [
            u.id,
            u.name,
            S.ROLE_NAME[u.role],
            u.title,
            u.region,
            u.email,
            uname(u.reportsTo),
          ]),
        ),
        "Everyone who can sign in, and their role.",
        "User id",
      ],
      [
        "Column access",
        (
          [
            [
              "Book",
              "Column",
              "Type",
              "Restricted",
              "Personal - owner",
              "Personal - visible to",
              "Super Admin",
              "Regional Head",
              "Relationship Manager",
              "System Admin",
              "Named exceptions",
            ],
          ] as SheetRow[]
        ).concat(
          Object.values(S.DATASETS).flatMap((d) =>
            d.cols.map((c) => [
              d.short,
              c.label,
              c.type,
              c.confidential ? "Yes" : "",
              c.owner ? uname(c.owner) : "",
              c.owner ? (c.scope === "team" ? "owner and team" : "owner only") : "",
              c.owner ? "view" : c.access.SUPER,
              c.owner ? "" : c.access.RH,
              c.owner ? "" : c.access.RM,
              c.owner ? "" : c.access.ADMIN,
              c.grants
                ? Object.entries(c.grants)
                    .map(([u, l]) => uname(u) + ": " + l)
                    .join("; ")
                : "",
            ]),
          ),
        ),
        "Who sees and edits each column.",
        "Book, Column",
      ],
      [
        "Upload rights",
        (
          [
            ["Role", "May upload", "Rows", "Columns", "May add investors", "Rows per file"],
          ] as SheetRow[]
        ).concat(
          (["SUPER", "ADMIN", "RH", "RM"] as const).map((r) => [
            S.ROLE_NAME[r],
            S.UPLOAD[r].on ? "Yes" : "No",
            S.UPLOAD[r].rows,
            S.UPLOAD[r].colText,
            S.UPLOAD[r].add ? "Yes" : "No",
            S.UPLOAD[r].max,
          ]),
        ),
        "Who may upload a file, and on what.",
        "Role",
      ],
      [
        "Tasks",
        (
          [
            [
              "Task id",
              "Row id",
              "Investor",
              "What",
              "From",
              "To",
              "Due",
              "Status",
              "Product",
              "Created",
            ],
          ] as SheetRow[]
        ).concat(
          S.TASKS.map((t) => [
            t.id,
            t.rowId,
            inv(t.rowId),
            t.title,
            uname(t.by),
            uname(t.to),
            t.due,
            t.status,
            t.product,
            t.created,
          ]),
        ),
        "Directives and tasks.",
        "Task id",
      ],
      [
        "Interactions",
        [["Row id", "Investor", "Date", "By", "Type", "Text", "With"]].concat(
          Object.entries(S.INTERACTIONS).flatMap(([id, a]) =>
            a.map((i) => [
              id,
              inv(id),
              i.date,
              uname(i.by),
              i.type,
              i.text,
              (i.attendees || []).join(", "),
            ]),
          ),
        ),
        "Meetings, calls, mails and notes on each investor.",
        "Row id, Date",
      ],
      [
        "Campaigns",
        (
          [
            [
              "Campaign id",
              "Name",
              "Book",
              "Column",
              "Owner",
              "Criteria",
              "Window",
              "Status",
              "Sent",
              "Opened",
              "Replied",
              "Bounced",
            ],
          ] as SheetRow[]
        ).concat(
          S.CAMPAIGNS.map((c) => [
            c.id,
            c.name,
            S.DATASETS[c.ds].short,
            c.col ? (S.DATASETS[c.ds].cols.find((x) => x.key === c.col) || {}).label : "",
            uname(c.owner),
            c.criteria,
            c.window,
            c.status,
            c.email.sent,
            c.email.opened,
            c.email.replied,
            c.email.bounced,
          ]),
        ),
        "Trips, events and letters, with their results.",
        "Campaign id",
      ],
      [
        "Scripts and templates",
        [["Id", "Kind", "Name", "Subject", "Body"]]
          .concat(S.SCRIPTS.map((s) => [s.id, "Follow-up script", s.name, s.subject, s.body]))
          .concat(S.TEMPLATES.map((t) => [t.id, "Mail template", t.name, t.subject, t.body])),
        "Wording used for mails.",
        "Id",
      ],
      [
        "Documents",
        (
          [
            [
              "Document id",
              "Name",
              "Type",
              "Date",
              "Audience",
              "Watermark",
              "Restricted",
              "Opened",
              "Downloads",
              "Owner",
            ],
          ] as SheetRow[]
        ).concat(
          S.DOCUMENTS.map((d) => [
            d.id,
            d.name,
            d.type,
            d.date,
            d.audience,
            d.watermark ? "Yes" : "No",
            d.confidential ? "Yes" : "",
            d.views,
            d.downloads,
            uname(d.owner),
          ]),
        ),
        "The register of documents. The files themselves sit in Samara storage.",
        "Document id",
      ],
      [
        "Saved views",
        [["View id", "Book", "Name", "Owner", "Filters"]].concat(
          S.VIEWS.map((v) => [
            v.id,
            S.DATASETS[v.ds].short,
            v.name,
            uname(v.owner),
            JSON.stringify(v.filters),
          ]),
        ),
        "Saved filters.",
        "View id",
      ],
      [
        "Import log",
        (
          [
            [
              "Import id",
              "When",
              "By",
              "Book",
              "File",
              "Rows read",
              "Cells changed",
              "Investors added",
              "Rows rejected",
              "Note",
              "Undone",
            ],
          ] as SheetRow[]
        ).concat(
          S.IMPORTS.map((i) => [
            i.id,
            i.when,
            uname(i.by),
            S.DATASETS[i.ds].short,
            i.file,
            i.read,
            i.changed,
            i.added,
            i.rejected,
            i.note || "",
            i.undone ? "Yes" : "",
          ]),
        ),
        "Every file that was loaded.",
        "Import id",
      ],
      [
        "Audit log",
        [["When", "Who", "Action", "Where", "Detail", "Old value", "New value", "From"]].concat(
          S.AUDIT.map((a) => [
            a.ts,
            uname(a.user),
            a.action,
            a.target,
            a.detail,
            a.old,
            a.new,
            a.ip,
          ]),
        ),
        "Every sign-in, edit, view, export, access change and mail. Append-only.",
        "When, Who",
      ],
    ];
    const readme: SheetRow[] = (
      [
        ["Samara Capital Group - Client Solutions Group"],
        ["Full export of the database. Strictly Confidential. Not for Distribution."],
        [],
        ["Taken by", me().name],
        ["Taken on", nowStamp()],
        ["Reason", why],
        [],
        [
          "This workbook contains human-readable tables and a Restore snapshot sheet. For a full restore, use Restore backup in the prototype. The tables can be edited in Excel or imported into another system independently.",
        ],
        [],
        ["Sheet", "Rows", "What it holds", "Key"],
      ] as SheetRow[]
    ).concat(
      T.map(([n, aoa, what, key]) => [n, aoa.length - 1, what, key]),
      [
        [
          snapshotSheet,
          "",
          "Restore data for both books and their related records. Keep this sheet intact.",
          "Part",
        ],
      ],
    );
    return [["Read me", readme], ...T.map(([n, aoa]): Sheet => [n, aoa])];
  }

  // ---------------- page ----------------
  PAGES.data = () => {
    const I = impState(),
      sup = role() === "SUPER",
      right = upRight(),
      ds = S.DATASETS[I.ds];
    if (!sup && !right.on)
      return page(
        "#data",
        <div className="banner red">
          <div>
            <b>Upload is not open to your role.</b>
            {" A Super Admin can switch it on under Access, Upload rights."}
          </div>
        </div>,
      );
    const tab = sup || I.tab === "log" ? I.tab : "in";
    const open = ds.cols.filter(mayUploadCol);
    const steps = (
      <div className="steps">
        {keyed(
          [
            [1, "Choose the file"],
            [2, "Check - nothing is written"],
            [3, "Imported"],
          ].map(([n, l]) => (
            <div className={I.step === n ? "on" : I.step > Number(n) ? "done" : ""}>
              <b>{n}</b>
              {l}
            </div>
          )),
        )}
      </div>
    );
    let body: ReactNode = "";
    if (tab === "in" && I.step === 1)
      body = (
        <>
          {
            <>
              {steps}
              {I.err ? (
                <div className="banner red">
                  <div>
                    <b>The file was not imported.</b> {esc(I.err)}
                  </div>
                </div>
              ) : (
                ""
              )}
            </>
          }
          {
            <div className="grid2" style={css("grid-template-columns:1.3fr 1fr")}>
              <div className="card">
                <h3>Which book, which file</h3>
                <div className="tabs" style={css("margin-bottom:14px")}>
                  {keyed(
                    Object.values(S.DATASETS).map((d) => (
                      <a
                        className={I.ds === d.key ? "on" : ""}
                        onClick={() => {
                          A.impDs(d.key);
                        }}
                      >
                        {d.short}
                      </a>
                    )),
                  )}
                </div>
                <div className="drop">
                  <b>Excel workbook (.xlsx) or CSV</b>
                  <div className="small muted" style={css("margin:4px 0 12px")}>
                    One row per person. The Email column finds the investor. Only the columns in the
                    file are touched.
                  </div>
                  <div className="row" style={css("justify-content:center;flex-wrap:wrap")}>
                    <label className="btn primary" style={css("cursor:pointer")}>
                      Choose a file
                      <input
                        type="file"
                        accept=".xlsx,.xls,.csv"
                        style={css("display:none")}
                        onChange={(event) => {
                          A.impFile(event.currentTarget);
                        }}
                      />
                    </label>
                    <button
                      className="btn"
                      onClick={() => {
                        A.impUseSample();
                      }}
                    >
                      Use the sample file
                    </button>
                    <button
                      className="btn"
                      onClick={() => {
                        A.impTemplate();
                      }}
                    >
                      ⇩ Download the template
                    </button>
                  </div>
                </div>
                <div className="small muted" style={css("margin-top:10px")}>
                  {"The sample file has "}
                  {sup
                    ? "changed cells, a new investor, a bad value and a row with no email"
                    : "changed cells, a value in a column you may not upload, a row outside your book, a new investor and a row with no email"}
                  {
                    " - to show what the check catches. Use invented accounts with email addresses ending in .example."
                  }
                </div>
              </div>
              <div className="card">
                <h3>What you may upload</h3>
                <div className="kvt">
                  <span>Signed in as</span>
                  <span>
                    <b>{me().name}</b>
                    {" - "}
                    {S.ROLE_NAME[role()]}
                  </span>
                  <span>Rows</span>
                  <span>{right.rows}</span>
                  <span>Columns</span>
                  <span>
                    {right.colText}
                    {" - "}
                    {open.length}
                    {" of "}
                    {ds.cols.length}
                    {" in "}
                    {ds.short}
                  </span>
                  <span>New investors</span>
                  <span>{right.add ? "May add" : "May update only, not add"}</span>
                  <span>Rows per file</span>
                  <span>
                    {"Up to "}
                    {right.max.toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="chips" style={css("margin-top:12px")}>
                  {keyed(
                    open.map((c) => (
                      <span className="chip" style={css("cursor:default")}>
                        {esc(c.label)}
                      </span>
                    )),
                  )}
                </div>
                <div className="small muted" style={css("margin-top:12px")}>
                  {sup ? (
                    <>
                      {"These rights are set per role under "}
                      <a
                        href="#access"
                        onClick={() => {
                          state.tab.acc = "upload";
                        }}
                      >
                        Access, Upload rights
                      </a>
                      .
                    </>
                  ) : (
                    "These rights are set by a Super Admin."
                  )}
                  {
                    " A one-time load above 10 lakh rows is run by the technology team from the backend, through the same checks."
                  }
                </div>
              </div>
            </div>
          }
        </>
      );
    if (tab === "in" && I.step === 2) {
      const D = I.dry;
      if (!D) return page("#data", <p>Import preview unavailable.</p>);
      const sk = Object.entries(D.skipped);
      const nsk = sk.reduce((a, [, s]) => a + s.n, 0);
      const mask = (c: Column | undefined, v: CellValue) =>
        colLevel(c) === "masked" && v ? (
          <span className="muted">••••••</span>
        ) : (
          esc(v) || <span className="muted">(blank)</span>
        );
      body = (
        <>
          {steps}
          {
            <>
              <div className="banner blue">
                <div>
                  <b>{esc(I.file)}</b>
                  {" has been read and checked against "}
                  {ds.short}. Nothing has been written yet.
                </div>
              </div>
              <div className="grid4">
                <div className="kpi">
                  <div className="v">{I.body.length}</div>
                  <div className="l">Rows read</div>
                  <div className="d">
                    {D.unchanged}
                    {" with nothing to change"}
                  </div>
                </div>
                <div className="kpi orange">
                  <div className="v">{D.changes.length}</div>
                  <div className="l">Cells to change</div>
                  <div className="d">
                    {"on "}
                    {D.rowsChanged}
                    {" investors"}
                  </div>
                </div>
                <div className="kpi">
                  <div className="v">{D.adds.length}</div>
                  <div className="l">New investors</div>
                  <div className="d">
                    {right.add ? "will be added as prospects" : "your role cannot add"}
                  </div>
                </div>
                <div className={"kpi " + (D.rejects.length ? "red" : "")}>
                  <div className="v">{D.rejects.length}</div>
                  <div className="l">Rows rejected</div>
                  <div className="d">
                    {nsk}
                    {" cell"}
                    {nsk === 1 ? "" : "s"}
                    {" skipped for column rights"}
                  </div>
                </div>
              </div>
              <div className="grid2" style={css("margin-top:14px")}>
                <div className="card pad0">
                  <table className="t">
                    <tbody>
                      <tr>
                        <th>Column in the file</th>
                        <th>Goes to</th>
                        <th>Your right</th>
                      </tr>
                      {keyed(
                        I.heads.map((h, j) => {
                          const c = I.map[j];
                          const [k, t] = c
                            ? colRight(c)
                            : ["no", "Not a column of this book - ignored"];
                          return (
                            <tr>
                              <td>{esc(h)}</td>
                              <td>{c ? esc(c.label) : <span className="muted">-</span>}</td>
                              <td>
                                <span
                                  className={
                                    "pill " +
                                    (k === "yes" ? "green" : k === "key" ? "blue" : "grey")
                                  }
                                >
                                  {t}
                                </span>
                                {c && D.skipped[c.label] ? (
                                  <>
                                    {" "}
                                    <span className="small muted">
                                      {D.skipped[c.label].n}
                                      {" cell"}
                                      {D.skipped[c.label].n > 1 ? "s" : ""}
                                    </span>
                                  </>
                                ) : (
                                  ""
                                )}
                              </td>
                            </tr>
                          );
                        }),
                      )}
                    </tbody>
                  </table>
                </div>
                <div className="card pad0">
                  <table className="t">
                    <tbody>
                      <tr>
                        <th>Excel row</th>
                        <th>Rejected row</th>
                        <th>Why, and what to do</th>
                      </tr>
                      {childrenOr(
                        keyed(
                          D.rejects.map((x) => (
                            <tr>
                              <td className="num" style={css("width:70px")}>
                                {x.xl}
                              </td>
                              <td>
                                {role() === "ADMIN" ? (
                                  <span className="muted">••••••</span>
                                ) : (
                                  esc(x.who)
                                )}
                              </td>
                              <td className="small">{esc(x.why)}</td>
                            </tr>
                          )),
                        ),
                        <tr>
                          <td colSpan={3} className="muted">
                            No row was rejected.
                          </td>
                        </tr>,
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="card pad0" style={css("margin-top:14px")}>
                <table className="t">
                  <tbody>
                    <tr>
                      <th>Excel row</th>
                      <th>Investor</th>
                      <th>Column</th>
                      <th>Now</th>
                      <th>After the import</th>
                    </tr>{" "}
                    {keyed(
                      D.changes.slice(0, 40).map((x) => (
                        <tr>
                          <td className="num" style={css("width:70px")}>
                            {x.xl}
                          </td>
                          <td>
                            {mask(
                              ds.cols.find(
                                (c) => c.key === (I.ds === "domestic" ? "name" : "first"),
                              ),
                              rowName(x.row),
                            )}{" "}
                            <span className="muted small">
                              {mask(
                                ds.cols.find((c) => c.key === "company"),
                                x.row.company,
                              )}
                            </span>
                          </td>
                          <td>{esc(x.c.label)}</td>
                          <td>{mask(x.c, x.old)}</td>
                          <td>
                            <b>{mask(x.c, x.show)}</b>
                          </td>
                        </tr>
                      )),
                    )}{" "}
                    {keyed(
                      D.adds.map((a) => (
                        <tr className="hl">
                          <td className="num">{a.xl}</td>
                          <td>
                            {role() === "ADMIN" ? (
                              <span className="muted">••••••</span>
                            ) : (
                              esc(a.email)
                            )}
                          </td>
                          <td>New investor</td>
                          <td>
                            <span className="muted">(not in the book)</span>
                          </td>
                          <td>
                            <b>
                              {"Added as a prospect, "}
                              {a.cells.length}
                              {" columns filled"}
                            </b>
                          </td>
                        </tr>
                      )),
                    )}{" "}
                    {D.changes.length + D.adds.length ? (
                      ""
                    ) : (
                      <tr>
                        <td colSpan={5} className="muted">
                          Nothing in the file differs from the book.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div className="row" style={css("margin-top:14px")}>
                <button
                  className="btn"
                  onClick={() => {
                    A.impBack();
                  }}
                >
                  Back
                </button>
                <span className="sp"></span>
                <span className="small muted">
                  Rejected rows and skipped cells are left out. The rest is written as one batch
                  that can be undone.
                </span>
                <button
                  className="btn primary"
                  disabled={!(D.changes.length + D.adds.length)}
                  onClick={() => {
                    A.impCommit();
                  }}
                >
                  {"Import "}
                  {D.changes.length}
                  {" change"}
                  {D.changes.length === 1 ? "" : "s"}
                  {D.adds.length ? " and " + D.adds.length + " new" : ""}
                </button>
              </div>
            </>
          }
        </>
      );
    }
    if (tab === "in" && I.step === 3) {
      const im = S.IMPORTS.find((x) => x.id === I.last);
      if (!im) return page("#data", <p>Import record unavailable.</p>);
      body = (
        <>
          {steps}
          {
            <>
              <div className="banner green">
                <div>
                  <b>
                    {im.id}
                    {" is in."}
                  </b>{" "}
                  {im.changed}
                  {" cells changed, "}
                  {im.added}
                  {" investors added, "}
                  {im.rejected}
                  {
                    " rows left out. Last Update moved to today on the rows that changed, and the audit log has the batch."
                  }
                </div>
              </div>
              <div className="row">
                <a
                  className="btn primary"
                  href="#investors"
                  onClick={() => {
                    state.ds = I.ds;
                  }}
                >
                  Open the grid
                </a>
                <button
                  className="btn"
                  onClick={() => {
                    A.impBack();
                  }}
                >
                  Import another file
                </button>
                <button
                  className="btn"
                  onClick={() => {
                    A.impTab("log");
                  }}
                >
                  History
                </button>
                <span className="sp"></span>
                <button
                  className="btn danger"
                  onClick={() => {
                    A.impUndo(im.id);
                    A.impTab("log");
                  }}
                >
                  Undo this import
                </button>
              </div>
            </>
          }
        </>
      );
    }
    if (tab === "out") {
      const sheets = fullBook("");
      body = (
        <div className="grid2" style={css("grid-template-columns:1.5fr 1fr")}>
          <div className="card pad0">
            <table className="t">
              <tbody>
                <tr>
                  <th>Sheet in the workbook</th>
                  <th className="num">Rows</th>
                  <th>What it holds</th>
                </tr>
                {keyed(
                  sheets[0][1].slice(10).map((r) => (
                    <tr>
                      <td>
                        <b>{esc(r[0])}</b>
                      </td>
                      <td className="num">
                        {r[1] === "" ? "—" : Number(r[1]).toLocaleString("en-IN")}
                      </td>
                      <td className="small">{esc(r[2])}</td>
                    </tr>
                  )),
                )}
              </tbody>
            </table>
          </div>
          <div className="card">
            <h3>Take the whole database out</h3>
            <p className="small" style={css("margin:0 0 10px")}>
              One Excel workbook with readable tables and a snapshot for a full restore. Use Restore
              backup to load the snapshot into the demo.
            </p>
            <div className="field">
              <label>Reason</label>
              <input id="fxr" placeholder="e.g. quarterly copy for the Samara vault" />
            </div>
            <div className="chk">
              <input type="checkbox" defaultChecked={true} disabled={true} />
              {" Tell "}
              {otherSuper()}
              {" by mail, with the reason"}
            </div>
            <div className="chk">
              <input type="checkbox" defaultChecked={true} disabled={true} />
              {" Record it in the audit log"}
            </div>
            <button
              className="btn primary"
              style={css("margin-top:8px")}
              onClick={() => {
                A.fullExport();
              }}
            >
              ⇩ Download the workbook
            </button>
            <div className="small muted" style={css("margin-top:12px")}>
              Only the two Super Admins see this tab. Proposed for the build: the same workbook
              saved to Samara's own storage on a schedule, so a copy exists even when nobody asks
              for one.
            </div>
          </div>
        </div>
      );
    }
    if (tab === "restore") {
      const backup = I.backup;
      body = (
        <div className="card">
          <h3>Restore the full demo from Excel</h3>
          <p>
            Choose a full workbook exported by this version. Restore replaces both investor books
            and the related records in this browser.
          </p>
          <label className="btn">
            Choose a backup workbook
            <input
              type="file"
              aria-label="Choose a backup workbook"
              accept=".xlsx"
              style={{ display: "none" }}
              onChange={(event) => A.loadRestore(event.currentTarget)}
            />
          </label>
          {I.restoreError && (
            <p className="bad" role="alert">
              {I.restoreError}
            </p>
          )}
          {backup && (
            <div className="banner blue" style={{ marginTop: 14 }}>
              <div>
                <b>{backup.name}</b>
                <div>
                  {backup.saved.ds.domestic.rows.length} domestic and{" "}
                  {backup.saved.ds.intl.rows.length} international accounts. Ready to restore.
                </div>
              </div>
              <button className="btn primary" onClick={A.restoreWorkbook}>
                Restore demo data
              </button>
            </div>
          )}
        </div>
      );
    }
    if (tab === "log")
      body = (
        <div className="card pad0">
          <table className="t">
            <tbody>
              <tr>
                <th>Import</th>
                <th>When</th>
                <th>By</th>
                <th>Book</th>
                <th>File</th>
                <th className="num">Rows read</th>
                <th className="num">Cells changed</th>
                <th className="num">Added</th>
                <th className="num">Rejected</th>
                <th>Note</th>
                <th></th>
              </tr>
              {childrenOr(
                keyed(
                  S.IMPORTS.filter((i) => sup || role() === "ADMIN" || i.by === me().id).map(
                    (i) => (
                      <tr>
                        <td>
                          <b>{i.id}</b>
                        </td>
                        <td className="mono small">{i.when}</td>
                        <td>{uname(i.by)}</td>
                        <td>{S.DATASETS[i.ds].short}</td>
                        <td className="small">{esc(i.file)}</td>
                        <td className="num">{i.read.toLocaleString("en-IN")}</td>
                        <td className="num">{i.changed.toLocaleString("en-IN")}</td>
                        <td className="num">{i.added.toLocaleString("en-IN")}</td>
                        <td className="num">{i.rejected}</td>
                        <td className="small">{esc(i.note || "")}</td>
                        <td>
                          {i.undone ? (
                            <span className="pill grey">Undone</span>
                          ) : i.undo && (sup || i.by === me().id) ? (
                            <button
                              className="btn xs"
                              onClick={() => {
                                A.impUndo(i.id);
                              }}
                            >
                              Undo
                            </button>
                          ) : (
                            ""
                          )}
                        </td>
                      </tr>
                    ),
                  ),
                ),
                <tr>
                  <td colSpan={11} className="muted">
                    No file loaded yet.
                  </td>
                </tr>,
              )}
            </tbody>
          </table>
        </div>
      );
    return page(
      "#data",
      <>
        <div className="pagehead">
          <div>
            <h1>{sup ? "Import and export" : "Import from Excel"}</h1>
            <p>
              {sup
                ? "Excel stays the way in and the way out. A file goes in within the uploader's rights, row by row and column by column. The whole database comes out as one workbook whenever a Super Admin wants it."
                : "Update your investors from an Excel or CSV file. The file is checked against your rows and your columns before anything is written."}
            </p>
          </div>
        </div>
        <div className="tbar">
          <div className="tabs">
            {keyed(
              [
                ["in", "Import a file"],
                ...(sup
                  ? [
                      ["out", "Export everything"],
                      ["restore", "Restore backup"],
                    ]
                  : []),
                ["log", "History"],
              ].map(([k, l]) => (
                <a
                  className={tab === k ? "on" : ""}
                  onClick={() => {
                    A.impTab(k);
                  }}
                >
                  {l}
                </a>
              )),
            )}
          </div>
        </div>
        {body}
      </>,
    );
  };
  return { personalTab, uploadTab };
}
