import type { ReactNode } from "react";
import type { DemoActions, DemoContext, DemoState, DemoView } from "./demo-context";
import type {
  AccessLevel,
  Book,
  BookKey,
  Column,
  InvestorRow,
  Role,
  Sheet,
  User,
} from "../lib/models";

import { css, DemoSelect, Icon, keyed } from "./ui";
import { createDemoData } from "../lib/data";
import { installDataIO } from "./workbooks";
import { installStaffPages } from "./staff";
import { installPortal } from "./portal";
import XLSX from "../lib/vendor/sheetjs.cjs";
import { applySnapshot, isDemoEmail, snapshot } from "../lib/snapshot";

export function startDemo(update: (patch: DemoView) => void) {
  /* Samara Client Solutions - prototype core: state, access model, grid, router */
  const S = createDemoData();
  const PAGES: DemoContext["PAGES"] = {};
  const $: DemoContext["$"] = <T extends HTMLElement = HTMLInputElement>(s: string) =>
    document.querySelector<T>(s)!;
  const esc: DemoContext["esc"] = (value) => String(value ?? "");
  const rowName: DemoContext["rowName"] = (row) => row.name || row.first + " " + row.last;
  const nowStamp = () => {
    const d = new Date();
    return (
      S.fmt(S.TODAY) +
      " " +
      String(d.getHours()).padStart(2, "0") +
      ":" +
      String(d.getMinutes()).padStart(2, "0")
    );
  };
  const uname: DemoContext["uname"] = (id) => (id && S.USERS[id]?.name) || id || "";
  const money: DemoContext["money"] = (n) => (n ? "INR " + (+n).toFixed(1) + " Cr" : "-");
  const cap: DemoContext["cap"] = (s) => (s ? s[0].toUpperCase() + s.slice(1) : "");
  const otherSuper = () =>
    Object.values(S.USERS)
      .filter((u) => u.role === "SUPER" && u.id !== me().id)
      .map((u) => u.name)
      .join(", ");
  // ---------------- persistence (edits survive a reload in this browser) ----------------
  const KEY = "samara_proto_v2";
  function persist() {
    try {
      localStorage.setItem(KEY, JSON.stringify(snapshot(S)));
    } catch {
      // Browser storage may be unavailable or full.
    }
  }
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "null");
    if (saved?.ds?.domestic && saved?.ds?.intl) applySnapshot(S, saved);
  } catch {
    // A fresh seed is available if the browser copy could not be read.
  }
  function resetDemo() {
    localStorage.removeItem(KEY);
    sessionStorage.removeItem("samara_user");
    location.hash = "#login";
    location.reload();
  }

  // ---------------- session / state ----------------
  const state: DemoState = {
    user: null,
    ds: "domestic",
    filters: {},
    sort: null,
    q: "",
    sel: new Set(),
    view: null,
    pop: null,
    edit: null,
    tab: {},
    portal: "login",
    otp: "",
    rec: false,
    recS: 0,
    special: null,
    book: false,
  };
  function setUser(id: string) {
    state.user = S.USERS[id];
    state.ds = "domestic";
    sessionStorage.setItem("samara_user", id);
    state.sel = new Set();
    state.filters = {};
    state.sort = null;
    state.q = "";
    state.view = null;
    state.special = null;
    state.book = false;
    state.tab = {};
    state.edit = null;
    state.imp = null;
    state.fu = null;
    state.portal = "login";
    state.otp = "";
    closeModal();
    closePop();
  }
  (function () {
    const u = sessionStorage.getItem("samara_user");
    if (u && S.USERS[u]) state.user = S.USERS[u];
  })();
  const me: DemoContext["me"] = () => state.user!;
  const role: DemoContext["role"] = () => state.user?.role as Role;

  // ---------------- audit ----------------
  function logAudit(
    action: string,
    target: string,
    detail?: string,
    oldv?: unknown,
    newv?: unknown,
  ) {
    S.AUDIT.unshift({
      ts: nowStamp(),
      user: me().id,
      action,
      target,
      detail: detail || "",
      old: oldv == null ? "" : String(oldv),
      new: newv == null ? "" : String(newv),
      ip: role() === "INVESTOR" ? "Mobile app" : "This browser",
    });
    persist();
  }

  // ---------------- access model ----------------
  // level for a column for the current user: edit | view | masked | hidden
  function colLevel(col: Column | undefined, u = me()): AccessLevel {
    u = u || me();
    if (!u || !col) return "hidden";
    if (col.owner) {
      // personal working column: the owner edits, Super Admins can see, the owner's team only if shared
      if (u.id === col.owner) return "edit";
      if (u.role === "SUPER") return "view";
      const o = S.USERS[col.owner];
      if (
        col.scope === "team" &&
        ["RH", "RM"].includes(u.role) &&
        (u.id === o.reportsTo || u.reportsTo === o.id || u.region === o.region)
      )
        return "view";
      return "hidden";
    }
    if (col.grants && col.grants[u.id]) return col.grants[u.id];
    return col.access[u.role] || "hidden";
  }
  function visibleCols(ds: BookKey, u?: User) {
    // a personal column sits right after the frozen columns, where its owner works
    const v = S.DATASETS[ds].cols.filter((c) => colLevel(c, u) !== "hidden"),
      own = v.filter((c) => c.owner),
      rest = v.filter((c) => !c.owner);
    let at = 0;
    rest.forEach((c, i) => {
      if (c.sticky) at = i + 1;
    });
    return rest.slice(0, at).concat(own, rest.slice(at));
  }
  function scopeRows(ds: string, u = me()) {
    const book = (S.DATASETS as Partial<Record<string, Book>>)[ds];
    const rows = book?.rows ?? [];
    if (state.book && u.id === me()?.id && u.role === "SUPER") {
      return rows.filter((row) => row.rm1 === u.id || row.rm2 === u.id);
    }
    if (u.role === "SUPER" || u.role === "ADMIN") return rows;
    const rule = u.scope || (u.role === "RH" ? "region" : "rm12");
    if (rule === "rm1") return rows.filter((row) => row.rm1 === u.id);
    if (rule === "rm12") return rows.filter((row) => row.rm1 === u.id || row.rm2 === u.id);
    if (rule === "region") {
      return rows.filter((row) => row.region === u.region || S.USERS[row.rm1]?.reportsTo === u.id);
    }
    if (!rule.startsWith("view:")) return [];
    const view = S.VIEWS.find((item) => "view:" + item.id === rule && item.ds === ds);
    if (!view) return [];
    const filters = Object.entries(view.filters).map(
      ([key, values]) => [book?.cols.find((column) => column.key === key), values] as const,
    );
    return rows.filter(
      (row) =>
        (view.special !== "stale" || row.lastUpdateDays > 90) &&
        filters.every(([column, values]) => column && values.includes(cellText(row, column))),
    );
  }
  function scopeText(ds: BookKey) {
    const u = me();
    const n = scopeRows(ds).length,
      t = S.DATASETS[ds].rows.length;
    if (state.book)
      return (
        <>
          {"My book - "}
          <span className="n">{n}</span>
          {" of "}
          {t}
          {" rows where Samara RM1 or RM2 = "}
          {u.name}
          {". "}
          <a
            onClick={() => {
              A.toggleBook();
            }}
          >
            Back to full book
          </a>
        </>
      );
    if (u.role === "SUPER")
      return (
        <>
          {"Super Admin - all "}
          <span className="n">{t}</span>
          {" rows, all columns, including restricted ones and the personal columns of the team. "}
          <a
            onClick={() => {
              A.toggleBook();
            }}
          >
            Show only my book
          </a>
        </>
      );
    if (u.role === "ADMIN")
      return (
        <>
          {"System Admin - all "}
          <span className="n">{t}</span>
          {" rows for structure and support, but names, emails, mobiles and notes are "}
          <b>masked</b>. Unmasking needs a Super Admin approval and is logged.
        </>
      );
    if (u.role === "RH" || u.role === "RM") {
      const rule = u.scope || (u.role === "RH" ? "region" : "rm12");
      const view = S.VIEWS.find((item) => "view:" + item.id === rule);
      const description =
        {
          region: "investors in your region and those covered by your RMs.",
          rm1: "investors where you are Samara RM1.",
          rm12: "investors where you are Samara RM1 or RM2.",
        }[rule] || (view ? "investors in " + view.name + "." : "your assigned list.");
      return (
        <>
          {u.role === "RH" ? "Regional Head (" + u.region + ") - " : "Your book - "}
          <span className="n">{n}</span> of {t} rows. {description}
        </>
      );
    }
    return "";
  }
  const canExport = () => role() === "SUPER";
  const cellText: DemoContext["cellText"] = (row, col) => {
    const v = row[col.key];
    if (v == null || v === "") return "";
    if (col.type === "user") return uname(String(v));
    return String(v);
  };

  // ---------------- UI helpers ----------------
  let toastTimer: ReturnType<typeof setTimeout> | undefined;
  function toast(content: ReactNode, ms = 3600) {
    clearTimeout(toastTimer);
    update({
      toast: (
        <div className="toast" role="status">
          {content}
        </div>
      ),
    });
    toastTimer = setTimeout(() => update({ toast: null }), ms);
  }
  function modal(content: ReactNode, { wide = false } = {}) {
    update({
      bulk: null,
      modal: (
        <div
          className="ovl"
          id="modal"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <div className={wide ? "modal wide" : "modal"}>{content}</div>
        </div>
      ),
    });
  }
  function closeModal() {
    if ($("#modal")) update({ modal: null, bulk: null });
  }
  function mh(title: string, sub?: string) {
    return (
      <div className="mh">
        <div>
          <h2>{title}</h2>
          {sub ? <div className="small muted">{sub}</div> : ""}
        </div>
        <button
          className="x"
          onClick={() => {
            closeModal();
          }}
        >
          ×
        </button>
      </div>
    );
  }
  function closePop() {
    if (!state.pop) return;
    state.pop = null;
    update({ popover: null });
  }
  function dismissPopover(event: MouseEvent) {
    if (state.pop && event.target instanceof Element && !event.target.closest("#pop, .h"))
      closePop();
  }
  // ---------------- shell ----------------
  const NAV: Record<Role, [string, string][]> = {
    SUPER: [
      ["#home", "Home"],
      ["#investors", "Investors"],
      ["#tasks", "Tasks"],
      ["#campaigns", "Campaigns"],
      ["#documents", "Documents"],
      ["#data", "Import and export"],
      ["#access", "Access"],
      ["#audit", "Audit log"],
      ["#mis", "MIS"],
    ],
    ADMIN: [
      ["#home", "Console"],
      ["#users", "Users"],
      ["#access", "Access (read-only)"],
      ["#data", "Import"],
      ["#audit", "Audit log"],
      ["#investors", "Investors (masked)"],
      ["#mis", "System MIS"],
    ],
    RH: [
      ["#home", "Home"],
      ["#investors", "Investors"],
      ["#tasks", "Tasks"],
      ["#campaigns", "Campaigns"],
      ["#documents", "Documents"],
      ["#data", "Import"],
      ["#mis", "Team MIS"],
    ],
    RM: [
      ["#home", "My book"],
      ["#investors", "Investors"],
      ["#tasks", "Tasks"],
      ["#campaigns", "Campaigns"],
      ["#documents", "Documents"],
      ["#data", "Import"],
      ["#mobile", "On the phone"],
    ],
    INVESTOR: [],
  };
  const navFor = (u: User) =>
    (NAV[u.role] || []).filter(
      ([h]) => h !== "#data" || (u.role !== "INVESTOR" && S.UPLOAD[u.role].on),
    );
  function protoStrip() {
    const opts = keyed(
      Object.values(S.USERS).map((u) => (
        <option value={u.id} selected={me() && me().id === u.id}>
          {u.name}
          {" - "}
          {S.ROLE_NAME[u.role]}
        </option>
      )),
    );
    return (
      <div className="proto">
        <span className="tag">Prototype</span>
        <span>
          Dummy data - every name, number and email is invented. Your edits are kept in this browser
          only.
        </span>
        <span className="sp"></span>{" "}
        {me() ? (
          <>
            <span>Switch persona</span>
            <DemoSelect
              onChange={(event) => {
                A.switchUser(event.currentTarget.value);
              }}
            >
              {opts}
            </DemoSelect>
          </>
        ) : (
          ""
        )}
        <a
          onClick={() => {
            resetDemo();
          }}
        >
          Reset demo
        </a>
      </div>
    );
  }
  function header(active: string) {
    const u = me();
    const nav = keyed(
      navFor(u).map(([h, l]) => (
        <a href={h} className={active === h ? "on" : ""}>
          {l}
        </a>
      )),
    );
    return (
      <header className="hdr">
        <a href="#home">
          <img className="logo" src="/samara_logo.png" alt="Samara Capital" />
        </a>
        <nav>{nav}</nav>
        <span className="sp"></span>
        <div className="who">
          <span className={"rolechip " + (u.role === "SUPER" ? "super" : "")}>
            {S.ROLE_NAME[u.role]}
          </span>
          <span>{u.name}</span>
          <div className={"avatar " + (u.role === "SUPER" ? "" : "ink")}>{u.initials}</div>
          <a
            href="#login"
            onClick={() => {
              sessionStorage.removeItem("samara_user");
              state.user = null;
              closeModal();
            }}
          >
            Sign out
          </a>
        </div>
      </header>
    );
  }
  const FOOT = (
    <div className="foot">
      <span>Strictly Confidential. Not for Distribution.</span>
      <span className="sp"></span>
      <span>Samara Capital Group - Client Solutions Group - prototype on invented data</span>
    </div>
  );
  function page(active: string, body: ReactNode, full?: boolean) {
    return (
      <>
        {protoStrip()}
        {header(active)}
        <main className={full ? "full" : ""}>{body}</main>
        {FOOT}
      </>
    );
  }

  // ---------------- actions ----------------
  const A: DemoActions = {
    switchUser(id) {
      setUser(id);
      location.hash = S.USERS[id].role === "INVESTOR" ? "#portal" : "#home";
      render();
    },
    login(id) {
      setUser(id);
      logAudit(
        "Login",
        "System",
        S.USERS[id].role === "INVESTOR" ? "Mobile + OTP" : "Microsoft 365 sign-in, MFA passed",
      );
      location.hash = S.USERS[id].role === "INVESTOR" ? "#portal" : "#home";
    },
    pickPersona(id) {
      state.persona = id;
      render();
    },
    toggleBook() {
      state.book = !state.book;
      state.sel = new Set();
      render();
    },
    setDs(ds) {
      state.ds = ds;
      state.filters = {};
      state.sort = null;
      state.sel = new Set();
      state.view = null;
      state.special = null;
      render();
    },
    setQ(v) {
      state.q = v;
      renderGridOnly();
    },
    setView(id) {
      state.view = id || null;
      state.filters = {};
      state.special = null;
      const v = S.VIEWS.find((x) => x.id === id);
      if (v) {
        if (v.ds !== state.ds) state.ds = v.ds;
        state.filters = Object.fromEntries(
          Object.entries(v.filters).map(([k, a]) => [k, new Set(a)]),
        );
        state.special = v.special || null;
      }
      state.sel = new Set();
      render();
    },
    saveView() {
      const name = prompt(
        "Name this view (it is saved for you; a Super Admin can share it with a role):",
        "My view",
      );
      if (!name) return;
      const id = "v" + Date.now();
      S.VIEWS.push({
        id,
        ds: state.ds,
        name,
        filters: Object.fromEntries(Object.entries(state.filters).map(([k, s]) => [k, [...s]])),
        owner: me().id,
        special: state.special,
      });
      state.view = id;
      logAudit("Saved view", S.DATASETS[state.ds].short, name);
      render();
      toast(
        <>
          {"View "}
          <b>{esc(name)}</b>
          {" saved"}
        </>,
      );
    },
    // header popover
    hdrMenu(ev, key) {
      ev.stopPropagation();
      if (state.pop === key) return closePop();
      closePop();
      const col = S.DATASETS[state.ds].cols.find((c) => c.key === key);
      const th = ev.currentTarget.closest("th");
      if (!col || !th) return;
      state.pop = key;
      const r = th.getBoundingClientRect();
      const vals = [...new Set(baseRows().map((x) => cellText(x, col)))].sort((a, b) =>
        a === ""
          ? 1
          : b === ""
            ? -1
            : a.localeCompare(b, undefined, {
                numeric: true,
              }),
      );
      if (colLevel(col) === "masked") {
        state.pop = null;
        return toast("This column is masked for your role.");
      }
      const cur = state.filters[key];
      const content = (
        <>
          <div
            className="it"
            onClick={() => {
              A.sort(key, "asc");
            }}
          >
            ↑ Sort A to Z
          </div>
          <div
            className="it"
            onClick={() => {
              A.sort(key, "desc");
            }}
          >
            ↓ Sort Z to A
          </div>{" "}
          {col.note ? (
            <>
              <div className="sep"></div>
              <div className="it small muted" style={css("white-space:normal")}>
                {esc(col.note)}
              </div>
            </>
          ) : (
            ""
          )}{" "}
          {col.owner === me().id ? (
            <>
              <div className="sep"></div>
              <div
                className="it"
                onClick={() => {
                  closePop();
                  A.followUp(key);
                }}
              >
                <Icon name={9993} />
                {" Send follow-up to rows marked Y"}
              </div>
              <div
                className="it"
                onClick={() => {
                  closePop();
                  A.shareCol(key);
                }}
              >
                {col.scope === "team"
                  ? "Make it private to me again"
                  : "Share with my team (view only)"}
              </div>
              <div
                className="it"
                onClick={() => {
                  closePop();
                  A.removeCol(key);
                }}
              >
                Remove column
              </div>
            </>
          ) : (
            ""
          )}{" "}
          {role() === "SUPER" && !col.owner ? (
            <>
              <div className="sep"></div>
              <div
                className="it"
                onClick={() => {
                  closePop();
                  A.colAccess(key);
                }}
              >
                <Icon name={128274} />
                {" Column access..."}
              </div>
              {col.key.startsWith("c_") ? (
                <div
                  className="it"
                  onClick={() => {
                    closePop();
                    A.removeCol(key);
                  }}
                >
                  Remove column
                </div>
              ) : (
                ""
              )}
            </>
          ) : (
            ""
          )}{" "}
          <div className="sep"></div>
          <div
            className="it"
            onClick={() => {
              A.clearFilter(key);
            }}
            style={css(cur ? "" : "color:var(--silver)")}
          >
            {'Clear filter from "'}
            {esc(col.label)}"
          </div>
          <div className="fs">
            <input
              placeholder="Search"
              onInput={(event) => {
                A.popSearch(event.currentTarget.value);
              }}
            />
          </div>
          <div className="fl" id="fl">
            <label>
              <input
                type="checkbox"
                defaultChecked={!cur}
                onChange={(event) => {
                  A.popAll(event.currentTarget.checked);
                }}
              />
              {" (Select All)"}
            </label>{" "}
            {keyed(
              vals.map((v) => (
                <label data-v={esc(v)}>
                  <input
                    type="checkbox"
                    defaultValue={esc(v)}
                    defaultChecked={!cur || cur.has(v)}
                  />{" "}
                  {v === "" ? "(Blanks)" : esc(v)}
                </label>
              )),
            )}
          </div>
          <div className="ft">
            <button
              className="btn sm"
              onClick={() => {
                closePop();
              }}
            >
              Cancel
            </button>
            <button
              className="btn sm primary"
              onClick={() => {
                A.popOk(key);
              }}
            >
              OK
            </button>
          </div>
        </>
      );
      update({
        popover: (
          <div
            className="pop"
            id="pop"
            style={{
              left: Math.min(r.left, window.innerWidth - 280),
              top: r.bottom + 2,
            }}
          >
            {content}
          </div>
        ),
      });
    },
    popSearch(q) {
      q = q.toLowerCase();
      $("#fl")
        .querySelectorAll<HTMLElement>("label[data-v]")
        .forEach(
          (l) => (l.style.display = (l.dataset.v ?? "").toLowerCase().includes(q) ? "" : "none"),
        );
    },
    popAll(on) {
      $("#fl")
        .querySelectorAll<HTMLInputElement>("label[data-v] input")
        .forEach((i) => (i.checked = on));
    },
    popOk(key) {
      const all = [...$("#fl").querySelectorAll<HTMLInputElement>("label[data-v] input")];
      const on = all.filter((i) => i.checked).map((i) => i.value);
      if (on.length === all.length) delete state.filters[key];
      else state.filters[key] = new Set(on);
      state.view = null;
      closePop();
      render();
    },
    sort(key, dir) {
      state.sort = {
        key,
        dir,
      };
      closePop();
      render();
    },
    clearFilter(key) {
      delete state.filters[key];
      closePop();
      render();
    },
    clearAll() {
      state.filters = {};
      state.special = null;
      state.view = null;
      state.q = "";
      render();
    },
    // selection
    selRow(id, on) {
      on ? state.sel.add(id) : state.sel.delete(id);
      render();
    },
    selAll(on) {
      state.sel = new Set(on ? gridRows().map((r) => r.id) : []);
      render();
    },
    clearSel() {
      state.sel = new Set();
      render();
    },
    // inline edit
    editCell(rowId, key) {
      const col = S.DATASETS[state.ds].cols.find((c) => c.key === key);
      if (!col || colLevel(col) !== "edit" || col.system) return;
      state.edit = {
        rowId,
        key,
      };
      render();
      const el = $("#cellEdit");
      if (el) {
        el.focus();
        if (el.select) el.select();
      }
    },
    commitCell(rowId, key, val) {
      const ds = S.DATASETS[state.ds];
      const row = ds.rows.find((r) => r.id === rowId);
      const col = ds.cols.find((c) => c.key === key);
      if (
        !row ||
        !col ||
        !scopeRows(state.ds).includes(row) ||
        colLevel(col) !== "edit" ||
        col.system
      )
        return;
      if (col.key === "email" && !isDemoEmail(String(val).trim())) {
        state.edit = null;
        toast("Use a dummy email address ending in .example.");
        return render();
      }
      const old = row[key];
      state.edit = null;
      if (col.type === "num") val = val === "" ? "" : +val;
      if (String(old) !== String(val)) {
        row[key] = val;
        row.lastUpdate = S.fmt(S.TODAY);
        row.lastUpdateDays = 0;
        logAudit(
          "Edit cell",
          row.company + " / " + (row.name || row.first + " " + row.last),
          col.label,
          cellText(
            {
              [key]: old,
            },
            col,
          ),
          cellText(row, col),
        );
        toast(
          <>
            {"Saved "}
            <b>{esc(col.label)}</b>
            {" - logged in the audit trail with the old and new value."}
          </>,
        );
      }
      render();
    },
    cancelEdit() {
      state.edit = null;
      render();
    },
    // bulk
    bulkSet() {
      const cols = visibleCols(state.ds).filter((c) => colLevel(c) === "edit" && !c.system);
      modal(
        <>
          {mh(
            "Set a value on selected rows",
            `${state.sel.size} rows selected - this is the "add a column, put Y against the ones I want" step`,
          )}
          {
            <>
              <div className="mb">
                <div className="field">
                  <label>Column</label>
                  <DemoSelect
                    id="bcol"
                    onChange={() => {
                      A.bulkOpts();
                    }}
                  >
                    {keyed(cols.map((c) => <option value={c.key}>{esc(c.label)}</option>))}
                  </DemoSelect>
                </div>
                <div className="field">
                  <label>Value</label>
                  <div id="bval"></div>
                </div>
              </div>
              <div className="mf">
                <button
                  className="btn"
                  onClick={() => {
                    closeModal();
                  }}
                >
                  Cancel
                </button>
                <button
                  className="btn primary"
                  onClick={() => {
                    A.bulkApply();
                  }}
                >
                  {"Apply to "}
                  {state.sel.size}
                  {" rows"}
                </button>
              </div>
            </>
          }
        </>,
      );
      A.bulkOpts();
    },
    bulkOpts() {
      const col = S.DATASETS[state.ds].cols.find((c) => c.key === $("#bcol").value);
      if (!col) return;
      const opts =
        col.type === "yn"
          ? ["Y", "YY", "N", ""]
          : col.type === "select"
            ? col.options
            : col.type === "user"
              ? Object.values(S.USERS)
                  .filter((u) => ["SUPER", "RM", "RH"].includes(u.role))
                  .map((u) => u.id)
              : null;
      const content = opts ? (
        <DemoSelect id="bv">
          {keyed(
            opts.map((o) => (
              <option value={o}>{o === "" ? "(blank)" : col.type === "user" ? uname(o) : o}</option>
            )),
          )}
        </DemoSelect>
      ) : (
        <input id="bv" placeholder="Value" />
      );
      update({ bulk: { target: $("#bval"), content } });
    },
    bulkApply() {
      const key = $("#bcol").value,
        val = $("#bv").value;
      const ds = S.DATASETS[state.ds];
      const col = ds.cols.find((c) => c.key === key);
      if (!col || col.system || colLevel(col) !== "edit") return;
      if (key === "email" && !isDemoEmail(val.trim())) {
        return toast("Use a dummy email address ending in .example.");
      }
      scopeRows(state.ds)
        .filter((r) => state.sel.has(r.id))
        .forEach((r) => {
          r[key] = col.type === "num" ? +val : val;
          r.lastUpdate = S.fmt(S.TODAY);
          r.lastUpdateDays = 0;
        });
      logAudit(
        "Bulk edit",
        ds.short,
        `${col.label} = ${
          cellText(
            {
              [key]: val,
            },
            col,
          ) || "(blank)"
        } on ${state.sel.size} selected rows${state.view ? " (view: " + S.VIEWS.find((v) => v.id === state.view)?.name + ")" : ""}`,
      );
      closeModal();
      toast(
        <>
          <b>{esc(col.label)}</b>
          {" set on "}
          {state.sel.size}
          {" rows. One audit line records the batch."}
        </>,
      );
      state.sel = new Set();
      render();
    },
    emailSel(campaignId) {
      const ds = S.DATASETS[state.ds];
      let rows = ds.rows.filter((r) => state.sel.has(r.id));
      const camp = campaignId ? S.CAMPAIGNS.find((c) => c.id === campaignId) : null;
      if (camp) {
        const d = S.DATASETS[camp.ds];
        const key = camp.col;
        rows = key
          ? d.rows.filter((r) => r[key] && r[key] !== "N")
          : d.rows.filter((r) => (r.products || "").includes("SCGTF"));
      }
      const t = S.TEMPLATES[camp && camp.watermark ? 2 : camp && camp.id === "C2" ? 1 : 0];
      const first = rows[0];
      const merge = (s: string) =>
        s
          .replace(/{{first_name}}/g, (first?.name || first?.first || "Investor").split(" ")[0])
          .replace(/{{sender_name}}/g, me().name)
          .replace(/{{city}}/g, camp && camp.id === "C1" ? "Hong Kong" : "Mumbai")
          .replace(/{{dates}}/g, "11-13 November")
          .replace(/{{event_name}}/g, "Samara Annual Investor Meet 2027")
          .replace(/{{event_date}}/g, "16 January 2027")
          .replace(/{{fund}}/g, "SCGTF")
          .replace(/{{quarter}}/g, "Q2 FY27")
          .replace(/{{company}}/g, first?.company || "");
      modal(
        <>
          {mh(
            "Send from the system",
            `${rows.length} recipients, each in BCC, each mail merged and logged against the investor`,
          )}
          {
            <>
              <div className="mb">
                <div className="frow">
                  <div className="field">
                    <label>From</label>
                    <input defaultValue={me().name + " <" + me().email + ">"} readOnly={true} />
                  </div>
                  <div className="field">
                    <label>Template</label>
                    <DemoSelect
                      onChange={(event) => {
                        A.emailTpl(event.currentTarget.value);
                      }}
                    >
                      {keyed(
                        S.TEMPLATES.map((x) => (
                          <option value={x.id} selected={x.id === t.id}>
                            {x.name}
                          </option>
                        )),
                      )}
                    </DemoSelect>
                  </div>
                </div>
                <div className="field">
                  <label>
                    {"BCC ("}
                    {rows.length})
                  </label>
                  <div className="chips" style={css("max-height:72px;overflow:auto")}>
                    {keyed(
                      rows.slice(0, 40).map((r) => (
                        <span className="chip">
                          {esc(r.name || r.first + " " + r.last)}
                          {" - "}
                          {esc(r.company)}
                        </span>
                      )),
                    )}
                    {rows.length > 40 ? (
                      <span className="chip">
                        {"+"}
                        {rows.length - 40}
                        {" more"}
                      </span>
                    ) : (
                      ""
                    )}
                  </div>
                  <div className="hint">
                    Bounced addresses are skipped automatically and flagged in the grid as POTENTIAL
                    = Bounced.
                  </div>
                </div>
                <div className="field">
                  <label>Subject</label>
                  <input id="esub" defaultValue={esc(merge(t.subject))} />
                </div>
                <div className="field">
                  <label>
                    {"Body (preview for "}
                    {esc(first?.name || first?.first || "")})
                  </label>
                  <textarea
                    id="ebody"
                    style={css("min-height:150px")}
                    defaultValue={esc(merge(t.body))}
                  />
                  <div className="hint">
                    {
                      "Merge fields: {{first_name}} {{company}} {{sender_name}} - rendered per recipient."
                    }
                  </div>
                </div>
                <div className="chk">
                  <input type="checkbox" id="ewm" defaultChecked={Boolean(camp?.watermark)} />
                  {
                    ' Attach PDF with a per-recipient watermark ("Prepared for <company>. Strictly Confidential. Not for Distribution.") and track opens'
                  }
                </div>
                <div className="chk">
                  <input type="checkbox" defaultChecked={true} />
                  {' Log one "Email sent" entry on every investor\'s timeline'}
                </div>
                <div className="chk">
                  <input type="checkbox" defaultChecked={true} />
                  {" Send a test copy to me first"}
                </div>
              </div>
              <div className="mf">
                <button
                  className="btn"
                  onClick={() => {
                    closeModal();
                  }}
                >
                  Cancel
                </button>
                <button
                  className="btn primary"
                  onClick={() => {
                    A.emailSend(rows.length, camp ? camp.id : "");
                  }}
                >
                  {"Send to "}
                  {rows.length}
                </button>
              </div>
            </>
          }
        </>,
        {
          wide: true,
        },
      );
    },
    emailTpl(id) {
      const t = S.TEMPLATES.find((x) => x.id === id);
      if (!t) return;
      $("#esub").value = t.subject;
      $("#ebody").value = t.body;
    },
    emailSend(n, cid) {
      const camp = S.CAMPAIGNS.find((c) => c.id === cid);
      const sub = $("#esub").value;
      if (camp) {
        camp.email.sent += n;
        camp.email.opened += Math.round(n * 0.6);
        camp.email.replied += Math.round(n * 0.2);
        camp.status = "Live";
      }
      const ds = S.DATASETS[state.ds];
      ds.rows
        .filter((r) => state.sel.has(r.id))
        .forEach((r) => {
          (S.INTERACTIONS[r.id] = S.INTERACTIONS[r.id] || []).unshift({
            date: S.fmt(S.TODAY),
            by: me().id,
            type: "Email",
            text: "Sent: " + sub,
            system: true,
          });
        });
      logAudit(
        "Email sent",
        camp ? "Campaign: " + camp.name : ds.short,
        `${n} recipients, BCC${$("#ewm").checked ? ", watermarked PDF per recipient" : ""}. Subject: ${sub}`,
      );
      closeModal();
      state.sel = new Set();
      toast(
        <>
          {"Queued to "}
          <b>{n}</b>
          {" recipients. Opens, replies and bounces will show on the campaign page."}
        </>,
      );
      render();
    },
    taskSel() {
      const rows = S.DATASETS[state.ds].rows.filter((r) => state.sel.has(r.id));
      A.newTask(rows.map((r) => r.id));
    },
    // add / remove column
    addCol() {
      const roles = ["RH", "RM", "ADMIN"] as const;
      const sup = role() === "SUPER";
      state.colFor = sup ? "roles" : "me";
      const nMine = scopeRows(state.ds).length,
        nAll = S.DATASETS[state.ds].rows.length;
      modal(
        <>
          {mh(
            "Add a column",
            sup
              ? "A working column of your own, or a column for the roles you tick. Nobody else can see that it exists."
              : "A working column of your own. It is not a change to the master.",
          )}
          {
            <>
              <div className="mb">
                <div className="field">
                  <label>Who is this column for</label>
                  <div className="radio" id="cfor">
                    <label
                      className={sup ? "" : "on"}
                      onClick={(event) => {
                        A.radio(event.currentTarget, "me");
                        A.colFor("me");
                      }}
                    >
                      Only me
                    </label>
                    <label
                      onClick={(event) => {
                        A.radio(event.currentTarget, "team");
                        A.colFor("team");
                      }}
                    >
                      Me and my team (they can view)
                    </label>
                    {sup ? (
                      <label
                        className="on"
                        onClick={(event) => {
                          A.radio(event.currentTarget, "roles");
                          A.colFor("roles");
                        }}
                      >
                        The roles I choose below
                      </label>
                    ) : (
                      ""
                    )}
                  </div>
                  <div className="hint" id="cforhint">
                    {sup
                      ? ""
                      : `The column shows only for you, on the ${nMine} rows of your book out of ${nAll}. For everyone else the header does not exist. Super Admins can see it.`}
                  </div>
                </div>
                <div className="frow">
                  <div className="field">
                    <label>Column name</label>
                    <input
                      id="cname"
                      placeholder={
                        sup
                          ? "e.g. Emerging Leaders Fund, Dubai trip Feb 27"
                          : "e.g. Nov 26 follow-up"
                      }
                    />
                  </div>
                  <div className="field">
                    <label>Type</label>
                    <DemoSelect id="ctype">
                      <option value="yn">Y / N flag</option>
                      <option value="select">Dropdown (H, M, L)</option>
                      <option value="text">Free text</option>
                      <option value="date">Date</option>
                      <option value="num">Number</option>
                    </DemoSelect>
                  </div>
                </div>
                <div id="crolebox" style={css(sup ? "" : "display:none")}>
                  <div className="field">
                    <label>Who can see it</label>
                    <table className="t">
                      <tbody>
                        <tr>
                          <th>Role</th>
                          <th>Access</th>
                        </tr>
                        <tr>
                          <td>Super Admins</td>
                          <td>
                            <span className="acc edit">Edit</span>
                          </td>
                        </tr>{" "}
                        {keyed(
                          roles.map((r) => (
                            <tr>
                              <td>{S.ROLE_NAME[r]}</td>
                              <td>
                                <div className="radio" id={"acc_" + r}>
                                  <label
                                    className="on"
                                    onClick={(event) => {
                                      A.radio(event.currentTarget, "hidden");
                                    }}
                                  >
                                    Hidden
                                  </label>
                                  <label
                                    onClick={(event) => {
                                      A.radio(event.currentTarget, "view");
                                    }}
                                  >
                                    View
                                  </label>
                                  <label
                                    onClick={(event) => {
                                      A.radio(event.currentTarget, "edit");
                                    }}
                                  >
                                    Edit
                                  </label>
                                </div>
                              </td>
                            </tr>
                          )),
                        )}
                      </tbody>
                    </table>
                  </div>
                  <div className="chk">
                    <input type="checkbox" id="cconf" defaultChecked={sup} />
                    {
                      " Restricted - mark with a lock, keep out of every export except a Super Admin's, and record each unlock"
                    }
                  </div>
                  <div className="chk">
                    <input type="checkbox" id="ccamp" />
                    {
                      " This is a trip / event column (Y = on the list) - creates a campaign so the list can be emailed from the system"
                    }
                  </div>
                </div>
              </div>
              <div className="mf">
                <button
                  className="btn"
                  onClick={() => {
                    closeModal();
                  }}
                >
                  Cancel
                </button>
                <button
                  className="btn primary"
                  onClick={() => {
                    A.addColOk();
                  }}
                >
                  Add column
                </button>
              </div>
            </>
          }
        </>,
      );
    },
    radio(el, v) {
      const parent = el.parentElement;
      if (!parent) return;
      [...parent.children].forEach((c) => c.classList.remove("on"));
      el.classList.add("on");
      parent.dataset.v = v;
    },
    colFor(v) {
      state.colFor = v;
      $("#crolebox").style.display = v === "roles" ? "" : "none";
      const n = scopeRows(state.ds).length,
        t = S.DATASETS[state.ds].rows.length;
      $("#cforhint").textContent =
        v === "me"
          ? `The column shows only for you${role() === "SUPER" ? " and the other Super Admin" : ", on the " + n + " rows of your book out of " + t + ". For everyone else the header does not exist. Super Admins can see it"}.`
          : v === "team"
            ? "You fill it in; your regional head and the RMs of your region can read it on the rows they share with you."
            : "";
    },
    shareCol(key) {
      const col = S.DATASETS[state.ds].cols.find((c) => c.key === key);
      if (!col) return;
      const old = col.scope;
      col.scope = old === "team" ? "me" : "team";
      logAudit(
        "Access change",
        "Personal column: " + col.label,
        "Visible to",
        old === "team" ? "my team" : "only me",
        col.scope === "team" ? "my team" : "only me",
      );
      render();
      toast(
        <>
          <b>{esc(col.label)}</b>
          {" is now "}
          {col.scope === "team" ? "readable by your team" : "private to you"}.
        </>,
      );
    },
    addColOk() {
      const name = $("#cname").value.trim();
      if (!name) return toast("Give the column a name");
      const type = $("#ctype").value as Column["type"];
      if (state.colFor !== "roles") {
        const ds = S.DATASETS[state.ds];
        const col: Column = {
          key: "p_" + Date.now(),
          label: name,
          w: 150,
          type,
          options: type === "select" ? ["H", "M", "L", ""] : undefined,
          owner: me().id,
          scope: state.colFor,
          created: S.fmt(S.TODAY),
          access: {
            SUPER: "view",
            RH: "hidden",
            RM: "hidden",
            ADMIN: "hidden",
          },
          note: "Personal working column of " + me().name + ", added on " + S.fmt(S.TODAY),
        };
        const at = ds.cols.findIndex((c) => c.key === "email");
        ds.cols.splice(at < 0 ? ds.cols.length : at, 0, col);
        ds.rows.forEach((r) => (r[col.key] = ""));
        logAudit(
          "Add column",
          ds.short,
          `Personal column "${name}" (${type}). Visible to: ${state.colFor === "team" ? "my team" : "only me"}`,
        );
        closeModal();
        render();
        const g = $(".gridscroll");
        if (g) g.scrollLeft = g.scrollWidth;
        return toast(
          <>
            {"Column "}
            <b>{esc(name)}</b>
            {
              " added for you. Tick the rows, set Y on them, then use the column header to send the follow-up."
            }
          </>,
          6000,
        );
      }
      const acc: Column["access"] = { SUPER: "edit" };
      (["RH", "RM", "ADMIN"] as const).forEach(
        (r) => (acc[r] = ($("#acc_" + r).dataset.v || "hidden") as AccessLevel),
      );
      const col: Column = {
        key: "c_" + Date.now(),
        label: name,
        w: 140,
        type,
        options: type === "select" ? ["H", "M", "L", ""] : undefined,
        access: acc,
        confidential: $("#cconf").checked,
        note: "Added by " + me().name + " on " + S.fmt(S.TODAY),
      };
      if ($("#ccamp").checked) {
        col.campaign = name;
        S.CAMPAIGNS.unshift({
          id: "C" + Date.now(),
          name,
          ds: state.ds,
          col: col.key,
          owner: me().id,
          criteria: "Rows where " + name + " = Y",
          window: "TBD",
          status: "Draft list",
          email: {
            subject: "",
            sent: 0,
            opened: 0,
            replied: 0,
            bounced: 0,
            rsvp: 0,
          },
        });
      }
      const ds = S.DATASETS[state.ds];
      const at = ds.cols.findIndex((c) => c.key === "email");
      ds.cols.splice(at < 0 ? ds.cols.length : at, 0, col);
      ds.rows.forEach((r) => (r[col.key] = ""));
      logAudit(
        "Add column",
        ds.short,
        `Added column "${name}" (${type})${col.confidential ? ", confidential" : ""}. Access: RH ${acc.RH}, RM ${acc.RM}, Admin ${acc.ADMIN}`,
      );
      closeModal();
      render();
      toast(
        <>
          {"Column "}
          <b>{esc(name)}</b>
          {" added. "}
          {Object.values(acc).filter((v) => v === "hidden").length === 3
            ? "Only the Super Admins can see it until it is opened up under Access."
            : "Roles you ticked can see it now."}
        </>,
      );
    },
    removeCol(key) {
      const ds = S.DATASETS[state.ds];
      const i = ds.cols.findIndex((c) => c.key === key);
      if (i < 0) return;
      const c = ds.cols[i];
      if (!confirm(`Remove column "${c.label}"? Values are kept in the audit trail.`)) return;
      ds.cols.splice(i, 1);
      logAudit("Remove column", ds.short, c.label);
      render();
    },
    colAccess(key, ds) {
      ds = ds || state.ds;
      const col = S.DATASETS[ds].cols.find((c) => c.key === key);
      if (!col) return;
      const lv: AccessLevel[] = ["hidden", "masked", "view", "edit"];
      const people = Object.values(S.USERS).filter((u) => ["RH", "RM", "ADMIN"].includes(u.role));
      modal(
        <>
          {mh(
            `Access - ${esc(col.label)}`,
            col.confidential
              ? "Restricted column. Every change here is written to the audit log."
              : "Role defaults, then exceptions for named people.",
          )}
          {
            <>
              <div className="mb">
                <h4 style={css("margin-bottom:8px")}>By role</h4>
                <table className="t">
                  <tbody>
                    {keyed(
                      (["RH", "RM", "ADMIN"] as const).map((r) => (
                        <tr>
                          <td>{S.ROLE_NAME[r]}</td>
                          <td>
                            <span
                              className={"acc " + col.access[r]}
                              onClick={(event) => {
                                A.cycleAcc(ds, key, r, null, event.currentTarget);
                              }}
                            >
                              {cap(col.access[r])}
                            </span>
                          </td>
                        </tr>
                      )),
                    )}
                  </tbody>
                </table>
                <h4 style={css("margin:14px 0 8px")}>Exceptions for named people</h4>
                <table className="t">
                  <tbody>
                    {keyed(
                      people.map((u) => (
                        <tr>
                          <td>
                            {u.name}{" "}
                            <span className="muted small">
                              {"- "}
                              {S.ROLE_NAME[u.role]}
                              {", "}
                              {u.region}
                            </span>
                          </td>
                          <td>
                            <span
                              className={"acc " + ((col.grants || {})[u.id] || col.access[u.role])}
                              onClick={(event) => {
                                A.cycleAcc(ds, key, null, u.id, event.currentTarget);
                              }}
                            >
                              {cap((col.grants || {})[u.id] || col.access[u.role])}
                              {(col.grants || {})[u.id] ? " *" : ""}
                            </span>
                          </td>
                        </tr>
                      )),
                    )}
                  </tbody>
                </table>
                <div className="hint" style={css("margin-top:8px")}>
                  Click a level to cycle Hidden - Masked - View - Edit. * = exception set for that
                  person. Row scope still applies on top: an RM with Edit on a column edits it only
                  on their own rows.
                </div>
              </div>
              <div className="mf">
                <button
                  className="btn primary"
                  onClick={() => {
                    closeModal();
                    render();
                  }}
                >
                  Done
                </button>
              </div>
            </>
          }
        </>,
      );
    },
    cycleAcc(ds, key, r, uid, el) {
      const col = S.DATASETS[ds].cols.find((c) => c.key === key);
      if (!col) return;
      const lv: AccessLevel[] = ["hidden", "masked", "view", "edit"];
      const cur = r
        ? col.access[r]
        : uid
          ? col.grants?.[uid] || col.access[S.USERS[uid].role]
          : undefined;
      const nx = lv[(lv.indexOf(cur ?? "hidden") + 1) % 4];
      if (r) col.access[r] = nx;
      else if (uid) {
        col.grants = col.grants || {};
        col.grants[uid] = nx;
      }
      el.className = "acc " + nx;
      el.textContent = cap(nx) + (uid ? " *" : "");
      logAudit(
        "Access change",
        "Column: " + col.label,
        (r ? S.ROLE_NAME[r] : uname(uid ?? undefined)) + " access",
        cur,
        nx,
      );
    },
    exportGrid() {
      if (!canExport()) {
        logAudit(
          "Export blocked",
          S.DATASETS[state.ds].short,
          "Export attempted by " + S.ROLE_NAME[role()] + " - not permitted. Logged.",
        );
        return toast(
          <>
            {"Export is restricted to the two Super Admins. "}
            <b>This attempt has been recorded.</b>
          </>,
        );
      }
      modal(
        <>
          {mh(
            "Export to Excel",
            `Only the two Super Admins can export. The reason and row count go to the audit log, and ${otherSuper()} is told.`,
          )}
          {
            <>
              <div className="mb">
                <div className="field">
                  <label>What</label>
                  <div>
                    {gridRows().length}
                    {" rows x "}
                    {visibleCols(state.ds).length}
                    {" columns (current filter)"}
                  </div>
                </div>
                <div className="field">
                  <label>Reason</label>
                  <input id="exr" placeholder="e.g. board pack, auditor request" />
                </div>
                <div className="chk">
                  <input type="checkbox" defaultChecked={true} />
                  {" Watermark every sheet with my name and today's date"}
                </div>
                <div className="chk">
                  <input type="checkbox" id="exconf" />
                  {" Include restricted columns"}
                </div>
              </div>
              <div className="mf">
                <button
                  className="btn"
                  onClick={() => {
                    closeModal();
                  }}
                >
                  Cancel
                </button>
                <button
                  className="btn primary"
                  onClick={() => {
                    A.exportOk();
                  }}
                >
                  Export
                </button>
              </div>
            </>
          }
        </>,
      );
    },
    exportOk() {
      const cols = visibleCols(state.ds).filter((c) => !c.confidential || $("#exconf").checked),
        rows = gridRows();
      const aoa: Sheet[1] = [
        cols.map((c) => c.label),
        ...rows.map((row) =>
          cols.map((col) =>
            col.type === "num" && row[col.key] !== "" ? Number(row[col.key]) : cellText(row, col),
          ),
        ),
      ];
      logAudit(
        "Export",
        S.DATASETS[state.ds].short,
        `Excel export - ${rows.length} rows, ${cols.length} columns. Reason: ${$("#exr").value || "(none given)"}. ${otherSuper()} notified.`,
      );
      saveBook(
        [[S.DATASETS[state.ds].short.replace(/[()]/g, ""), aoa]],
        `SCG_${state.ds === "domestic" ? "SCIBD" : "SCGBD"}-Export_StrictlyConfidential_${isoToday()}_v1.xlsx`,
      );
      closeModal();
      toast(
        <>
          {"Exported to Excel. The audit log shows who, when, how many rows and why, and "}
          <b>{otherSuper()}</b>
          {" has been told."}
        </>,
      );
    },
    openCampaignInGrid(id) {
      const c = S.CAMPAIGNS.find((x) => x.id === id);
      if (!c) return;
      state.ds = c.ds;
      state.filters = c.col
        ? {
            [c.col]: new Set(["Y", "YY"]),
          }
        : {};
      state.view = null;
      state.special = null;
      location.hash = "#investors";
    },
    gotoRow(ds, id) {
      location.hash = "#inv/" + ds + "/" + id;
    },
  } as DemoActions;

  // ---------------- Excel out ----------------
  const isoToday = () => {
    const d = S.TODAY;
    return (
      d.getFullYear() +
      "-" +
      String(d.getMonth() + 1).padStart(2, "0") +
      "-" +
      String(d.getDate()).padStart(2, "0")
    );
  };
  function saveBook(sheets: Sheet[], filename: string) {
    // sheets: [[name, array of arrays], ...]
    const wb = XLSX.utils.book_new();
    sheets.forEach(([name, aoa]) => {
      const ws = XLSX.utils.aoa_to_sheet(aoa);
      ws["!cols"] = (aoa[0] || []).map((h, i) => ({
        wch: Math.min(
          48,
          Math.max(
            10,
            String(h).length + 2,
            ...aoa.slice(1, 60).map((r) => String(r[i] == null ? "" : r[i]).length + 1),
          ),
        ),
      }));
      XLSX.utils.book_append_sheet(wb, ws, name.slice(0, 31));
    });
    XLSX.writeFile(wb, filename);
  }

  // ---------------- grid data ----------------
  function baseRows() {
    return scopeRows(state.ds);
  }
  function gridRows() {
    let rows = baseRows();
    const cols = visibleCols(state.ds).filter((c) => colLevel(c) !== "masked");
    Object.entries(state.filters).forEach(([k, set]) => {
      const c = cols.find((x) => x.key === k);
      if (c) rows = rows.filter((r) => set.has(cellText(r, c)));
    });
    if (state.special === "stale") rows = rows.filter((r) => r.lastUpdateDays > 90);
    if (state.q) {
      const q = state.q.toLowerCase();
      rows = rows.filter((r) => cols.some((c) => cellText(r, c).toLowerCase().includes(q)));
    }
    const sort = state.sort;
    if (sort) {
      const c = cols.find((x) => x.key === sort.key);
      if (!c) return rows;
      const d = sort.dir === "asc" ? 1 : -1;
      rows = [...rows].sort((a, b) => {
        const x = a[c.key],
          y = b[c.key];
        if (c.type === "num") return ((Number(x) || 0) - (Number(y) || 0)) * d;
        return (
          String(cellText(a, c)).localeCompare(String(cellText(b, c)), undefined, {
            numeric: true,
          }) * d
        );
      });
    }
    return rows;
  }
  function renderGridOnly() {
    update({ screen: PAGES.investors() });
  }
  function cellHtml(r: InvestorRow, c: Column) {
    const lvl = colLevel(c);
    const v = cellText(r, c);
    if (state.edit && state.edit.rowId === r.id && state.edit.key === c.key) {
      const opts =
        c.type === "yn"
          ? ["", "Y", "YY", "N"]
          : c.type === "select"
            ? c.options
            : c.type === "user"
              ? [
                  "",
                  ...Object.values(S.USERS)
                    .filter((u) => ["SUPER", "RM", "RH"].includes(u.role))
                    .map((u) => u.id),
                ]
              : null;
      if (opts)
        return (
          <DemoSelect
            id="cellEdit"
            onChange={(event) => {
              A.commitCell(r.id, c.key, event.currentTarget.value);
            }}
            onBlur={() => {
              A.cancelEdit();
            }}
          >
            {keyed(
              opts.map((o) => (
                <option value={o} selected={String(r[c.key]) === String(o)}>
                  {o === "" ? "(blank)" : c.type === "user" ? uname(o) : o}
                </option>
              )),
            )}
          </DemoSelect>
        );
      return (
        <input
          id="cellEdit"
          defaultValue={esc(r[c.key])}
          onKeyDown={(event) => {
            if (event.key === "Enter") A.commitCell(r.id, c.key, event.currentTarget.value);
            if (event.key === "Escape") A.cancelEdit();
          }}
          onBlur={(event) => {
            A.commitCell(r.id, c.key, event.currentTarget.value);
          }}
        />
      );
    }
    if (lvl === "masked")
      return v ? (
        <span className="mask">{"•".repeat(Math.min(10, Math.max(4, v.length)))}</span>
      ) : (
        ""
      );
    if (c.type === "yn" || (c.type === "select" && ["Y", "YY"].includes(v)))
      return v ? <span className={"yn " + (v === "YY" ? "yy" : "")}>{esc(v)}</span> : "";
    if (c.type === "num") return v ? (c.key === "commitment" ? (+v).toFixed(1) : v) : "";
    if (c.link) return <a href={"#inv/" + state.ds + "/" + r.id}>{esc(v)}</a>;
    if (c.key === "lastUpdate")
      return <span className={r.lastUpdateDays > 90 ? "bad" : ""}>{esc(v)}</span>;
    if (c.key === "potential" && v === "Bounced") return <span className="pill red">Bounced</span>;
    if (c.key === "status")
      return (
        <span
          className={
            "pill " + (v === "Existing Investor" ? "green" : v === "Prospect" ? "blue" : "grey")
          }
        >
          {esc(v)}
        </span>
      );
    return esc(v);
  }
  function gridHtml() {
    const ds = S.DATASETS[state.ds];
    const cols = visibleCols(state.ds);
    const rows = gridRows();
    const total = baseRows().length;
    let left = 34;
    const stickyLeft: Record<string, number> = {};
    cols.forEach((c) => {
      if (c.sticky) {
        stickyLeft[c.key] = left;
        left += c.w;
      }
    });
    const th = keyed(
      cols.map((c) => (
        <th
          key={c.key}
          className={c.sticky ? "sticky" : ""}
          style={css(
            "min-width:" + c.w + "px;" + (c.sticky ? "left:" + stickyLeft[c.key] + "px" : ""),
          )}
        >
          <div
            className="h"
            onClick={(event) => {
              A.hdrMenu(event, c.key);
            }}
            title={esc(c.note || c.label)}
          >
            {esc(c.label)}
            {c.confidential ? (
              <span className="ctag">
                <Icon name={128274} />
                {" restricted"}
              </span>
            ) : (
              ""
            )}
            {c.campaign ? <span className="ctag">list</span> : ""}
            {c.owner ? (
              <span className="ctag">
                {c.owner === me().id
                  ? c.scope === "team"
                    ? "mine, team can view"
                    : "only me"
                  : "personal - " + esc(uname(c.owner).split(" ")[0])}
              </span>
            ) : (
              ""
            )}
            <span className={"fx " + (state.filters[c.key] ? "on" : "")}>
              {state.sort && state.sort.key === c.key ? (
                state.sort.dir === "asc" ? (
                  <>↑</>
                ) : (
                  <>↓</>
                )
              ) : (
                <>▾</>
              )}
            </span>
          </div>
        </th>
      )),
    );
    const allSel = rows.length > 0 && rows.every((r) => state.sel.has(r.id));
    const body = keyed(
      rows.slice(0, 400).map((r) => (
        <tr key={r.id} className={state.sel.has(r.id) ? "sel" : ""}>
          <td className="ck sticky" style={css("left:0")}>
            <input
              type="checkbox"
              defaultChecked={state.sel.has(r.id)}
              onChange={(event) => {
                A.selRow(r.id, event.currentTarget.checked);
              }}
            />
          </td>
          {keyed(
            cols.map((c) => {
              const lvl = colLevel(c);
              const ed = lvl === "edit" && !c.system;
              return (
                <td
                  key={c.key}
                  className={
                    (c.sticky ? "sticky" : "") +
                    " " +
                    (c.confidential || c.owner ? "tint" : "") +
                    " " +
                    (c.type === "num" ? "num" : "") +
                    " " +
                    (c.key === "sno" ? "rn" : "") +
                    " " +
                    (ed ? "edit" : "ro") +
                    " " +
                    (c.link ? "link" : "")
                  }
                  style={css(c.sticky ? "left:" + stickyLeft[c.key] + "px" : "")}
                  onDoubleClick={
                    ed
                      ? () => {
                          A.editCell(r.id, c.key);
                        }
                      : undefined
                  }
                  title={
                    ed
                      ? "Double-click to edit"
                      : lvl === "masked"
                        ? "Masked for your role"
                        : "Read-only for your role"
                  }
                >
                  {cellHtml(r, c)}
                </td>
              );
            }),
          )}
        </tr>
      )),
    );
    const wm = ["RM", "RH", "ADMIN"].includes(role()) ? (
      <div className="wm">
        {keyed(
          Array.from(
            {
              length: 12,
            },
            (_, i) => (
              <span
                style={css("left:" + (i % 4) * 26 + "%;top:" + (Math.floor(i / 4) * 30 + 8) + "%")}
              >
                {esc(me().name)}
                {" - "}
                {S.fmt(S.TODAY)}
                {" - Strictly Confidential"}
              </span>
            ),
          ),
        )}
      </div>
    ) : (
      ""
    );
    return (
      <div className="gridwrap">
        {wm}
        <div className="gridscroll">
          <table className="xl">
            <thead>
              <tr>
                <th className="ck sticky" style={css("left:0")}>
                  <input
                    type="checkbox"
                    defaultChecked={allSel}
                    onChange={(event) => {
                      A.selAll(event.currentTarget.checked);
                    }}
                  />
                </th>
                {th}
              </tr>
            </thead>
            <tbody>
              {body.length ? (
                body
              ) : (
                <tr>
                  <td
                    colSpan={cols.length + 1}
                    style={css("height:80px;text-align:center;color:var(--slate)")}
                  >
                    {"No rows match. "}
                    <a
                      onClick={() => {
                        A.clearAll();
                      }}
                    >
                      Clear filters
                    </a>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="statusbar">
          <span>Ready</span>
          <span>Filter Mode</span>
          <span>
            <span className="n">{rows.length}</span>
            {" of "}
            <span className="n">{total}</span>
            {" records found"}
            {rows.length > 400 ? " (first 400 shown)" : ""}
          </span>
          <span>
            {cols.length}
            {" columns visible"}
            {ds.cols.filter((c) => !c.owner).length - cols.filter((c) => !c.owner).length ? (
              <>
                {" - "}
                <span className="n">
                  {ds.cols.filter((c) => !c.owner).length - cols.filter((c) => !c.owner).length}
                </span>
                {" not open to your role"}
              </>
            ) : (
              ""
            )}
          </span>
          <span className="sp"></span>
          <span>{state.sel.size ? state.sel.size + " selected" : ""}</span>
          <span>{ds.file}</span>
        </div>
      </div>
    );
  }

  // ---------------- pages: login ----------------
  PAGES.login = () => {
    const P = [
      [
        "sumeet",
        "Super Admin - Sumeet Narang",
        "Everything: every row, every column, access, audit log, exports, MIS. Also an RM who can switch to his own book.",
      ],
      [
        "mudit",
        "Super Admin - Mudit Verma",
        "The second Super Admin. Same rights. Each is told when the other exports or changes access.",
      ],
      [
        "sameer",
        "System Admin - Sameer Kulkarni",
        "Runs the system: users, imports, errors, backups. Sees the structure, not the names - personal details are masked.",
      ],
      [
        "devika",
        "Regional Head - Devika Iyer (West)",
        "All investors in the West and those covered by her RMs. No restricted columns, no export.",
      ],
      [
        "riya",
        "Relationship Manager - Riya Mehta",
        "Only the rows where she is RM1 or RM2. Logs meetings by voice, keeps her own follow-up column, works her tasks.",
      ],
    ];
    const sel = state.persona || "sumeet";
    const u = S.USERS[sel];
    return (
      <>
        {protoStrip()}
        {
          <div className="login">
            <div className="left">
              <img className="logo" src="/samara_logo.png" alt="Samara Capital" />
              <h1>
                Client Solutions
                <br />
                Group
              </h1>
              <p>
                One place for every investor relationship Samara has - acquisition, onboarding and
                servicing - with the Excel feel the team already works in, and the access control
                Excel cannot give.
              </p>
              <ul>
                <li>
                  Row access: an RM sees their book, a regional head their region, the two Super
                  Admins everything.
                </li>
                <li>
                  Column access: a restricted product column exists only for the people it is
                  switched on for.
                </li>
                <li>
                  Excel in, Excel out: files are uploaded within each person's rights, and the whole
                  database can be taken out as one workbook by a Super Admin.
                </li>
                <li>
                  Every cell change, view, export and email is in the audit trail with the old and
                  new value.
                </li>
                <li>
                  Investors sign in with mobile and OTP; documents open watermarked, downloads are
                  tracked.
                </li>
              </ul>
              <div className="lfoot">
                Strictly Confidential. Not for Distribution. Prototype on invented data.
              </div>
            </div>
            <div className="right">
              <h2>Sign in</h2>
              <div className="muted small">
                Pick a persona to see what that person sees. Same data, different access.
              </div>
              <div className="personas">
                {keyed(
                  P.map(([id, t, d]) => (
                    <div
                      className={"persona " + (sel === id ? "on" : "")}
                      onClick={() => {
                        A.pickPersona(id);
                      }}
                    >
                      <div className={"avatar " + (S.USERS[id].role === "SUPER" ? "" : "ink")}>
                        {S.USERS[id].initials}
                      </div>
                      <div>
                        <b>{t}</b>
                        <span>{d}</span>
                      </div>
                    </div>
                  )),
                )}{" "}
                <div
                  className={"persona inv " + (sel === "nandini" ? "on" : "")}
                  onClick={() => {
                    A.pickPersona("nandini");
                  }}
                >
                  <div className="avatar ink">NR</div>
                  <div>
                    <b>Investor - Nandini Rao</b>
                    <span>
                      CIO, Vasudha Family Trust. Mobile and OTP on the phone: holdings, watermarked
                      documents, capital calls, her RM.
                    </span>
                  </div>
                </div>
              </div>
              <div className="loginbox">
                <div className="field">
                  <label>{u.role === "INVESTOR" ? "Mobile number" : "Samara work account"}</label>
                  <input defaultValue={u.login} readOnly={true} />
                </div>
                <button
                  className="btn primary"
                  style={css("width:100%;justify-content:center;padding:11px")}
                  onClick={() => {
                    A.login(sel);
                  }}
                >
                  {u.role === "INVESTOR" ? "Send OTP" : "Sign in with Microsoft"}
                  {" as "}
                  {u.name}
                </button>
                <div className="hint" style={css("margin-top:8px")}>
                  In the build: staff sign in with their Samara Microsoft 365 account and its second
                  factor, so there is no separate password; investors use mobile and OTP; sessions
                  close after 30 minutes idle.
                </div>
              </div>
            </div>
          </div>
        }
      </>
    );
  };

  // ---------------- pages: investors grid ----------------
  PAGES.investors = () => {
    const activeRole = role();
    const ds = S.DATASETS[state.ds];
    const views = S.VIEWS.filter(
      (v) =>
        v.ds === state.ds &&
        (role() === "SUPER" || v.owner === me().id || (S.USERS[v.owner] || {}).role === "SUPER"),
    );
    const nf = Object.keys(state.filters).length + (state.special ? 1 : 0);
    const act = state.sel.size ? (
      <div className="actbar">
        <b>
          {state.sel.size}
          {" selected"}
        </b>
        <span className="muted">- the "Y Y Y then pull the emails" step, done in one place</span>
        <span className="sp"></span>
        <button
          className="btn sm"
          onClick={() => {
            A.bulkSet();
          }}
        >
          Set a column value
        </button>
        <button
          className="btn sm"
          onClick={() => {
            A.taskSel();
          }}
        >
          Create task
        </button>
        <button
          className="btn sm"
          onClick={() => {
            A.followUp();
          }}
        >
          Follow-up from a script
        </button>
        <button
          className="btn sm accent"
          onClick={() => {
            A.emailSel();
          }}
        >
          <Icon name={9993} />
          {" Email selected (BCC)"}
        </button>
        <button
          className="btn sm ghost"
          onClick={() => {
            A.clearSel();
          }}
        >
          Clear
        </button>
      </div>
    ) : (
      ""
    );
    return page(
      "#investors",
      <>
        <div className="pagehead">
          <div>
            <h1>Investors</h1>
            <p>
              The two working masters, side by side, with Excel's filters and sorting - and with
              access decided per row and per column instead of per file.
            </p>
          </div>
          <span className="sp"></span>{" "}
          {role() === "SUPER" ||
          (S.SETTINGS.personalCols[role()] && ["RH", "RM"].includes(role())) ? (
            <button
              className="btn"
              onClick={() => {
                A.addCol();
              }}
            >
              + Add column
            </button>
          ) : (
            ""
          )}
          {activeRole !== "INVESTOR" && S.UPLOAD[activeRole].on ? (
            <a className="btn" href="#data">
              Import from Excel
            </a>
          ) : (
            ""
          )}
          <button
            className="btn"
            onClick={() => {
              A.exportGrid();
            }}
            title={
              canExport()
                ? "Export with reason - logged"
                : "Export is restricted to the two Super Admins"
            }
          >
            {"⇩ Export"}
            {canExport() ? (
              ""
            ) : (
              <>
                {" "}
                <span className="lock">
                  <Icon name={128274} />
                </span>
              </>
            )}
          </button>
        </div>
        <div className="scope">{scopeText(state.ds)}</div>
        <div className="tbar">
          <div className="tabs">
            {keyed(
              Object.values(S.DATASETS).map((d) => (
                <a
                  className={state.ds === d.key ? "on" : ""}
                  onClick={() => {
                    A.setDs(d.key);
                  }}
                >
                  {d.short} <span className="muted">{scopeRows(d.key).length}</span>
                </a>
              )),
            )}
          </div>
          <div className="search">
            <Icon name={128269} />{" "}
            <input
              placeholder="Search any column"
              defaultValue={esc(state.q)}
              onInput={(event) => {
                A.setQ(event.currentTarget.value);
              }}
            />
          </div>
          <DemoSelect
            className="sel"
            onChange={(event) => {
              A.setView(event.currentTarget.value);
            }}
          >
            <option value="">Saved views...</option>
            {keyed(
              views.map((v) => (
                <option value={v.id} selected={state.view === v.id}>
                  {esc(v.name)}
                </option>
              )),
            )}
          </DemoSelect>
          <button
            className="btn sm"
            onClick={() => {
              A.saveView();
            }}
          >
            Save view
          </button>
          {nf ? (
            <>
              <span className="pill orange">
                {nf}
                {" filter"}
                {nf > 1 ? "s" : ""}
                {" on"}
              </span>
              <button
                className="btn sm ghost"
                onClick={() => {
                  A.clearAll();
                }}
              >
                Clear
              </button>
            </>
          ) : (
            ""
          )}
          <span className="sp"></span>
          <span className="small muted">
            Double-click a cell to edit - click a header for sort and filter
          </span>
        </div>{" "}
        {act}
        <div id="gridhost">{gridHtml()}</div>
      </>,
      true,
    );
  };

  // ---------------- router ----------------
  let revision = 0;
  function render() {
    const h = (location.hash || "#login").slice(1);
    const [p, ...rest] = h.split("/");
    if (!me() && p !== "login") {
      location.hash = "#login";
      return;
    }
    if (p === "portal" && role() !== "INVESTOR") {
      location.hash = "#home";
      return;
    }
    if (me() && me().role === "INVESTOR" && !["login", "portal"].includes(p)) {
      location.hash = "#portal";
      return;
    }
    const restricted: Partial<Record<string, Role[]>> = {
      access: ["SUPER", "ADMIN"],
      users: ["SUPER", "ADMIN"],
      audit: ["SUPER", "ADMIN"],
      mobile: ["RM"],
      mis: ["SUPER", "ADMIN", "RH"],
    };
    if (restricted[p] && !restricted[p]?.includes(role())) {
      location.hash = "#home";
      return;
    }
    const fn = Object.hasOwn(PAGES, p) ? PAGES[p] : PAGES.home;
    const sy = window.scrollY,
      gs = $(".gridscroll");
    const gsx = gs ? [gs.scrollLeft, gs.scrollTop] : null;
    closePop();
    update({ screen: fn(...rest), revision: ++revision });
    if (state.lastHash !== h) {
      window.scrollTo(0, 0);
      state.lastHash = h;
    } else {
      window.scrollTo(0, sy);
      const g2 = $(".gridscroll");
      if (g2 && gsx) {
        g2.scrollLeft = gsx[0];
        g2.scrollTop = gsx[1];
      }
    }
  }
  const shared: DemoContext = {
    $,
    A,
    PAGES,
    S,
    canExport,
    cap,
    cellText,
    closeModal,
    colLevel,
    esc,
    isoToday,
    logAudit,
    me,
    mh,
    modal,
    money,
    nowStamp,
    otherSuper,
    page,
    persist,
    render,
    role,
    rowName,
    saveBook,
    scopeRows,
    setUser,
    state,
    toast,
    uname,
    visibleCols,
  };
  const accessTabs = installDataIO(shared);
  installStaffPages({ ...shared, ...accessTabs });
  installPortal(shared);

  render();
  window.addEventListener("hashchange", render);
  document.addEventListener("click", dismissPopover);

  return () => {
    clearTimeout(toastTimer);
    window.removeEventListener("hashchange", render);
    document.removeEventListener("click", dismissPopover);
  };
}
