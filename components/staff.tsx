import type { ReactNode } from "react";
import type { AuditEntry, BookKey, StaffRole } from "../lib/models";
import type { StaffActions, DemoContext, SpeechRecorder } from "./demo-context";
import { childrenOr, css, DemoSelect, Icon, keyed } from "./ui";

import { isDemoEmail } from "../lib/snapshot";

export function installStaffPages({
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
  logAudit,
  me,
  mh,
  modal,
  money,
  page,
  persist,
  personalTab,
  render,
  role,
  rowName,
  scopeRows,
  state,
  toast,
  uname,
  uploadTab,
  visibleCols,
}: DemoContext & {
  personalTab(readOnly: boolean): ReactNode;
  uploadTab(readOnly: boolean): ReactNode;
}) {
  /* Samara Client Solutions - internal pages */
  const crumbs = (...p: (string | [string, string])[]) => (
    <div className="crumbs">
      {keyed(
        p.map((x, i) =>
          i === p.length - 1 ? <b>{x}</b> : Array.isArray(x) ? <a href={x[1]}>{x[0]}</a> : x,
        ),
        " › ",
      )}
    </div>
  );
  const findRow = (ds: BookKey, id: string) => S.DATASETS[ds]?.rows.find((r) => r.id === id);
  const myTasks = () =>
    S.TASKS.filter((t) =>
      role() === "SUPER"
        ? true
        : role() === "RH"
          ? (S.USERS[t.to] &&
              (S.USERS[t.to].region === me().region || S.USERS[t.to].reportsTo === me().id)) ||
            t.by === me().id
          : role() === "ADMIN"
            ? t.by === me().id
            : t.to === me().id || t.by === me().id,
    );
  const statusPill = (s: string) => (
    <span
      className={
        "pill " +
        (s === "Done" ? "green" : s === "Overdue" ? "red" : s === "In progress" ? "blue" : "gold")
      }
    >
      {s}
    </span>
  );
  const svgBars = (items: { l: string; v: number; s?: string }[], color?: string) => {
    const mx = Math.max(...items.map((i) => i.v), 1);
    return (
      <table className="t plain">
        <tbody>
          {keyed(
            items.map((i) => (
              <tr>
                <td style={css("width:160px")}>{esc(i.l)}</td>
                <td>
                  <div className={"bar " + (color || "")}>
                    <i style={css("width:" + Math.round((i.v / mx) * 100) + "%")}></i>
                  </div>
                </td>
                <td className="num" style={css("width:70px")}>
                  {i.v}
                  {i.s || ""}
                </td>
              </tr>
            )),
          )}
        </tbody>
      </table>
    );
  };
  const feed = (n: number, filter?: (entry: AuditEntry) => boolean) => (
    <div className="tl">
      {keyed(
        S.AUDIT.filter(filter || (() => true))
          .slice(0, n)
          .map((a) => (
            <div className="ev">
              <div className="d">{a.ts}</div>
              <div className="t">
                <b>{uname(a.user)}</b>
                {" - "}
                {a.action}
                {" - "}
                {esc(a.target)}
                {a.detail ? (
                  <div className="muted small">
                    {esc(a.detail)}
                    {a.old || a.new ? (
                      <>
                        {" "}
                        <span className="mono">
                          {esc(a.old) || "(blank)"}
                          {" → "}
                          {esc(a.new) || "(blank)"}
                        </span>
                      </>
                    ) : (
                      ""
                    )}
                  </div>
                ) : (
                  ""
                )}
              </div>
            </div>
          )),
      )}
    </div>
  );
  Object.assign(A, {
    newTask(rowIds, ds) {
      ds = ds || state.ds;
      rowIds = rowIds || [];
      const people = Object.values(S.USERS).filter((u) => ["RM", "RH", "SUPER"].includes(u.role));
      const allRows = scopeRows(ds);
      modal(
        <>
          {mh(
            "New directive",
            rowIds.length
              ? `${rowIds.length} investor(s) selected`
              : "Assign a next step to a person, with a date. It shows on their home, in the investor timeline and in the audit log.",
          )}
          {
            <>
              <div className="mb">
                {" "}
                {rowIds.length ? (
                  ""
                ) : (
                  <div className="field">
                    <label>Investor</label>
                    <DemoSelect id="trow">
                      {keyed(
                        allRows.slice(0, 300).map((r) => (
                          <option value={r.id}>
                            {esc(rowName(r))}
                            {" - "}
                            {esc(r.company)}
                          </option>
                        )),
                      )}
                    </DemoSelect>
                  </div>
                )}{" "}
                <div className="field">
                  <label>What</label>
                  <input
                    id="ttitle"
                    defaultValue="Meet before 20 Dec - Fund 3B update and update on other Samara products"
                  />
                </div>
                <div className="frow">
                  <div className="field">
                    <label>Assign to</label>
                    <DemoSelect id="tto">
                      {keyed(
                        people.map((u) => (
                          <option value={u.id} selected={u.id === "riya"}>
                            {u.name}
                          </option>
                        )),
                      )}
                    </DemoSelect>
                  </div>
                  <div className="field">
                    <label>Due</label>
                    <input id="tdue" defaultValue="20-Dec-2026" />
                  </div>
                </div>
                <div className="field">
                  <label>Product (for MIS attribution)</label>
                  <DemoSelect id="tprod">
                    <option></option>
                    {keyed(
                      S.PRODUCTS.filter((p) => p.public || role() === "SUPER").map((p) => (
                        <option>{p.code}</option>
                      )),
                    )}
                  </DemoSelect>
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
                    A.newTaskOk(ds, rowIds.join(","));
                  }}
                >
                  Assign
                </button>
              </div>
            </>
          }
        </>,
      );
    },
    newTaskOk(ds, ids) {
      const rows = ids ? ids.split(",") : [$("#trow").value];
      rows.forEach((rid) => {
        const r = findRow(ds, rid);
        if (!r) return;
        const t = {
          id: "T" + Date.now() + rid,
          ds,
          rowId: rid,
          title: $("#ttitle").value,
          by: me().id,
          to: $("#tto").value,
          due: $("#tdue").value,
          status: "Open",
          product: $("#tprod").value,
          created: S.fmt(S.TODAY),
        };
        S.TASKS.unshift(t);
        (S.INTERACTIONS[rid] = S.INTERACTIONS[rid] || []).unshift({
          date: S.fmt(S.TODAY),
          by: me().id,
          type: "Directive",
          text: `${uname(t.to)} to: ${t.title} (due ${t.due})`,
        });
        logAudit(
          "Directive",
          r.company + " / " + rowName(r),
          `Task assigned to ${uname(t.to)}, due ${t.due}: ${t.title}`,
        );
      });
      closeModal();
      state.sel = new Set();
      toast(
        <>
          {"Directive sent to "}
          <b>{uname($("#tto").value)}</b>. It is on their home page now.
        </>,
      );
      render();
    },
    taskStatus(id, s) {
      const t = S.TASKS.find((x) => x.id === id);
      if (!t) return;
      const r = findRow(t.ds, t.rowId);
      if (!r) return;
      t.status = s;
      logAudit("Task " + s.toLowerCase(), r.company + " / " + rowName(r), t.title);
      render();
    },
    // meeting composer
    tab(k, v) {
      state.tab[k] = v;
      render();
    },
    mic(rowId) {
      const SAMPLE =
        "Met at their office with Riya. Positive on the Fund 3B performance update. Want the Fund IV teaser once first close is announced, likely allocation two to three crore. Also asked about the public equity product - send the note. Next step: call in the second week of November.";
      if (state.rec) {
        state.rec = false;
        clearInterval(state.recT);
        if (state.sr) {
          try {
            state.sr.stop();
          } catch (e) {}
          state.sr = null;
        }
        const ta = $("#mtext");
        const val = state.srText || (ta ? ta.value : "") || SAMPLE;
        state.srText = "";
        render();
        const t2 = $("#mtext");
        if (t2) t2.value = val;
        return;
      }
      state.rec = true;
      state.recS = 0;
      state.srText = "";
      const speech = window as Window & {
        SpeechRecognition?: new () => SpeechRecorder;
        webkitSpeechRecognition?: new () => SpeechRecorder;
      };
      const SR = speech.SpeechRecognition || speech.webkitSpeechRecognition;
      if (SR) {
        try {
          const sr = new SR();
          sr.lang = "en-IN";
          sr.continuous = true;
          sr.interimResults = true;
          sr.onresult = (e) => {
            let t = "";
            for (const r of e.results) t += r[0].transcript + " ";
            state.srText = t.trim();
            const ta = $("#mtext");
            if (ta) ta.value = state.srText;
          };
          sr.onerror = () => {};
          sr.start();
          state.sr = sr;
        } catch (e) {}
      }
      state.recT = setInterval(() => {
        state.recS++;
        const el = $("#recS");
        if (el) el.textContent = `Recording 0:${String(state.recS).padStart(2, "0")} - tap to stop`;
      }, 1000);
      render();
    },
    chip(el) {
      el.classList.toggle("on");
    },
    saveMeeting(ds, rowId) {
      const r = findRow(ds, rowId);
      if (!r) return;
      const text = $("#mtext").value.trim();
      if (!text) return toast("Say or type what happened");
      const att = [...document.querySelectorAll("#att .chip.on")].map((c) => c.textContent.trim());
      const type = $("#mtype").value;
      const vis = $("#mvis").value;
      (S.INTERACTIONS[rowId] = S.INTERACTIONS[rowId] || []).unshift({
        date: S.fmt(S.TODAY),
        by: me().id,
        type,
        text,
        attendees: att,
        voice: state.voiceUsed,
        vis,
      });
      r.lastUpdate = S.fmt(S.TODAY);
      r.lastUpdateDays = 0;
      r.note = text.slice(0, 90);
      const ns = $("#mnext").value.trim(),
        nd = $("#mdate").value.trim();
      if (ns) {
        r.nextStep = nd;
        S.TASKS.unshift({
          id: "T" + Date.now(),
          ds,
          rowId,
          title: ns,
          by: me().id,
          to: $("#mwho").value,
          due: nd,
          status: "Open",
          product: $("#mprod").value,
          created: S.fmt(S.TODAY),
        });
      }
      logAudit(
        state.voiceUsed ? "Voice note" : type,
        r.company + " / " + rowName(r),
        `${type} logged${att.length ? " - with " + att.join(", ") : ""}${ns ? "; next step: " + ns + " (" + nd + ")" : ""}${vis === "private" ? " - private to me and the Super Admins" : ""}`,
      );
      state.voiceUsed = false;
      toast("Update saved. Last Update moved to today; the audit trail has the entry.");
      render();
    },
    portalQueryReply(id) {
      const q = S.PORTAL.queries.find((x) => x.id === id);
      if (!q) return;
      const a = prompt("Reply to the investor", "Thank you - ");
      if (!a) return;
      q.status = "Answered";
      q.answer = a;
      q.by = me().name;
      logAudit("Query answered", "Vasudha Family Trust / Nandini Rao", q.text);
      render();
    },
    addUser() {
      modal(
        <>
          {mh(
            "Add a user",
            "Role decides the default access; region and manager decide the row scope.",
          )}
          {
            <>
              <div className="mb">
                <div className="frow">
                  <div className="field">
                    <label>Name</label>
                    <input id="uname" placeholder="Full name" />
                  </div>
                  <div className="field">
                    <label>Email</label>
                    <input id="uemail" placeholder="name@samara.example" />
                  </div>
                </div>
                <div className="frow">
                  <div className="field">
                    <label>Role</label>
                    <DemoSelect id="urole">
                      <option value="RM">Relationship Manager</option>
                      <option value="RH">Regional Head</option>
                      <option value="ADMIN">System Admin</option>
                    </DemoSelect>
                  </div>
                  <div className="field">
                    <label>Region</label>
                    <DemoSelect id="uregion">
                      <option>West</option>
                      <option>North</option>
                      <option>South</option>
                      <option>East</option>
                      <option>International</option>
                    </DemoSelect>
                  </div>
                </div>
                <div className="field">
                  <label>Reports to</label>
                  <DemoSelect id="umgr">
                    {keyed(
                      Object.values(S.USERS)
                        .filter((u) => ["RH", "SUPER"].includes(u.role))
                        .map((u) => <option value={u.id}>{u.name}</option>),
                    )}
                  </DemoSelect>
                </div>
                <div className="chk">
                  <input type="checkbox" defaultChecked={true} />
                  {" Row scope: rows where RM1 or RM2 = this person (default for RMs)"}
                </div>
                <div className="chk">
                  <input type="checkbox" defaultChecked={true} disabled={true} />
                  {" Sign-in through the Samara Microsoft 365 account with its second factor"}
                </div>
                <div className="chk">
                  <input type="checkbox" disabled={true} />
                  {" Allow export (the two Super Admins only - cannot be ticked here)"}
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
                    A.addUserOk();
                  }}
                >
                  Create and send invite
                </button>
              </div>
            </>
          }
        </>,
      );
    },
    addUserOk() {
      const n = $("#uname").value.trim();
      if (!n) return;
      const email = $("#uemail").value.trim();
      if (!isDemoEmail(email)) return toast("Use a dummy email address ending in .example.");
      const id = "u" + Date.now();
      const userRole = $("#urole").value as StaffRole;
      S.USERS[id] = {
        id,
        name: n,
        role: userRole,
        title: S.ROLE_NAME[userRole] + " - " + $("#uregion").value,
        region: $("#uregion").value,
        email,
        login: email,
        initials: n
          .split(" ")
          .map((x) => x[0])
          .join("")
          .slice(0, 2)
          .toUpperCase(),
        reportsTo: $("#umgr").value,
        isNew: true,
      };
      logAudit(
        "User added",
        n,
        `Role ${S.ROLE_NAME[userRole]}, Region ${$("#uregion").value}, reports to ${uname($("#umgr").value)}`,
      );
      closeModal();
      render();
      toast(
        <>
          <b>{esc(n)}</b>
          {" added. Invite mailed; sign-in is through the Samara Microsoft 365 account."}
        </>,
      );
    },
    setScope(uid, v) {
      const u = S.USERS[uid];
      const old = u.scope || (u.role === "RM" ? "rm12" : "region");
      u.scope = v;
      logAudit("Access change", "Row scope: " + u.name, "Row scope rule", old, v);
      persist();
      toast("Row scope changed and logged.");
    },
    docOpen(id) {
      const d = S.DOCUMENTS.find((x) => x.id === id);
      if (!d) return;
      const views = S.DOC_VIEWS.filter((v) => v.doc === id);
      modal(
        <>
          {mh(esc(d.name), `${d.type} - ${d.date} - audience: ${esc(d.audience)}`)}
          {
            <>
              <div className="mb">
                <div className="grid2">
                  <div
                    className="phone"
                    style={css("width:100%;height:auto;border-radius:12px;box-shadow:none")}
                  >
                    <div className="pscr" style={css("padding:14px")}>
                      <div className="wmdoc" style={css("min-height:320px")}>
                        <div className="wmk">
                          {"Prepared for Vasudha Family Trust "}
                          {S.fmt(S.TODAY)}
                          {" Strictly Confidential. Not for Distribution."}
                        </div>
                        <b style={css("font-size:13px;color:var(--navy)")}>{esc(d.name)}</b>
                        <br />
                        <br />
                        Dear Investor,
                        <br />
                        <br />
                        The quarter saw continued deployment across the portfolio. Net IRR and TVPI
                        for the fund are set out in the table below, together with the position of
                        each investment.
                        <br />
                        <br />
                        [Portfolio table]
                        <br />
                        <br />
                        Capital called to date and the expected timing of the next drawdown are on
                        page 3.
                        <br />
                        <br />
                        Samara Capital Advisors
                      </div>
                    </div>
                  </div>
                  <div>
                    <h4>What the reader gets</h4>
                    <ul className="small" style={css("padding-left:16px;line-height:1.7")}>
                      <li>
                        A PDF generated per recipient with their name, date and a hidden tracking id
                        in the watermark.
                      </li>
                      <li>
                        {"Opens in the portal viewer; download "}
                        {d.downloads ? "allowed and counted" : "switched off"}
                        {" for this document."}
                      </li>
                      <li>
                        Forwarding is traceable: the id on any leaked copy points to one investor.
                      </li>
                    </ul>
                    <h4 style={css("margin-top:10px")}>Who has opened it</h4>
                    <table className="t">
                      <tbody>
                        <tr>
                          <th>Who</th>
                          <th>When</th>
                          <th>Where</th>
                          <th>Min</th>
                        </tr>
                        {childrenOr(
                          keyed(
                            views.map((v) => (
                              <tr>
                                <td>{esc(v.who)}</td>
                                <td className="mono small">{v.when}</td>
                                <td className="small">{v.where}</td>
                                <td className="num">{v.mins}</td>
                              </tr>
                            )),
                          ),
                          <tr>
                            <td colSpan={4} className="muted">
                              Not opened yet
                            </td>
                          </tr>,
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
              <div className="mf">
                {role() === "SUPER" || role() === "RH" ? (
                  <button
                    className="btn"
                    onClick={() => {
                      closeModal();
                      state.sel = new Set(
                        S.DATASETS.domestic.rows
                          .filter((r) => (r.products || "").includes("SCGTF"))
                          .map((r) => r.id),
                      );
                      state.ds = "domestic";
                      A.emailSel("C3");
                    }}
                  >
                    Send to a list
                  </button>
                ) : (
                  ""
                )}
                <button
                  className="btn"
                  disabled={!canExport() ? true : undefined}
                  title={!canExport() ? "Download restricted to the Super Admins" : undefined}
                  onClick={() => {
                    logAudit("Download", esc(d.name), "Original file downloaded");
                    closeModal();
                    toast("Downloaded - logged");
                  }}
                >
                  {"⇩ Download original"}
                  {canExport() ? (
                    ""
                  ) : (
                    <>
                      {" "}
                      <Icon name={128274} />
                    </>
                  )}
                </button>
                <button
                  className="btn primary"
                  onClick={() => {
                    closeModal();
                  }}
                >
                  Close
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
    activateConf(ds, key, r) {
      const col = S.DATASETS[ds].cols.find((c) => c.key === key);
      if (!col) return;
      const old = col.access[r];
      col.access[r] = old === "hidden" ? "view" : "hidden";
      logAudit(
        "Access change",
        "Column: " + col.label,
        S.ROLE_NAME[r] + " access",
        old,
        col.access[r],
      );
      render();
      toast(
        <>
          <b>{esc(col.label)}</b>
          {" is now "}
          {col.access[r] === "hidden" ? "hidden from" : "visible to"} {S.ROLE_NAME[r]}s.
        </>,
      );
    },
    approveUnmask() {
      logAudit(
        "Unmask approved",
        "System Admin",
        "Sameer Kulkarni may see Name and Email on India (SCIBD) for 2 hours to fix duplicate imports",
      );
      toast("Approved for 2 hours. Logged, and it expires on its own.");
    },
  } satisfies StaffActions);

  // ---------------- home by role ----------------
  PAGES.home = () => {
    const u = me();
    const dom = S.DATASETS.domestic.rows,
      intl = S.DATASETS.intl.rows;
    if (u.role === "SUPER") {
      const mine =
        dom.filter((r) => r.rm1 === u.id || r.rm2 === u.id).length +
        intl.filter((r) => r.rm1 === u.id).length;
      const stale = dom.filter((r) => r.lastUpdateDays > 90).length;
      const open = S.TASKS.filter((t) => t.status !== "Done").length;
      const od = S.TASKS.filter((t) => t.status === "Overdue").length;
      return page(
        "#home",
        <>
          <div className="pagehead">
            <div>
              <h1>
                {"Good morning, "}
                {u.name.split(" ")[0]}
              </h1>
              <p>
                {S.fmt(S.TODAY)}. The whole book, what moved, and what needs your decision.
                Everything on this page is also an audit entry.
              </p>
            </div>
            <span className="sp"></span>
            <button
              className="btn"
              onClick={() => {
                A.newTask();
              }}
            >
              + Directive
            </button>
            <button
              className="btn"
              onClick={() => {
                state.ds = "domestic";
                A.addCol();
              }}
            >
              + Column
            </button>
            <a className="btn" href="#access">
              Access
            </a>
            <a className="btn primary" href="#data">
              Import and export
            </a>
          </div>
          <div className="grid4">
            <div className="kpi">
              <div className="v">{dom.length + intl.length}</div>
              <div className="l">Investors and prospects</div>
              <div className="d">
                {dom.length}
                {" India - "}
                {intl.length}
                {" international"}
              </div>
            </div>
            <div className="kpi">
              <div className="v">{mine}</div>
              <div className="l">My own book</div>
              <div className="d">
                {"rows where I am RM1 or RM2 - "}
                <a
                  onClick={() => {
                    state.book = true;
                    location.hash = "#investors";
                  }}
                >
                  open
                </a>
              </div>
            </div>
            <div className="kpi orange">
              <div className="v">{stale}</div>
              <div className="l">No touch in 90 days</div>
              <div className="d">
                {"India book - "}
                <a
                  onClick={() => {
                    A.setView("v_stale");
                  }}
                >
                  who they are
                </a>
              </div>
            </div>
            <div className="kpi blue">
              <div className="v">{open}</div>
              <div className="l">Open directives</div>
              <div className="d">
                {od}
                {" overdue - "}
                <a href="#tasks">tasks</a>
              </div>
            </div>
          </div>
          <div className="grid2" style={css("margin-top:14px")}>
            <div className="card">
              <div className="row">
                <h3>Campaigns and trips</h3>
                <span className="sp"></span>
                <a href="#campaigns" className="small">
                  All
                </a>
              </div>
              <table className="t">
                <tbody>
                  <tr>
                    <th>Name</th>
                    <th>List</th>
                    <th>Sent</th>
                    <th>Opened</th>
                    <th>Replied</th>
                    <th>Bounced</th>
                    <th></th>
                  </tr>
                  {keyed(
                    S.CAMPAIGNS.slice(0, 4).map((c) => {
                      const d = S.DATASETS[c.ds];
                      const n = c.col
                        ? d.rows.filter((r) => r[c.col ?? ""] && r[c.col ?? ""] !== "N").length
                        : d.rows.filter((r) => (r.products || "").includes("SCGTF")).length;
                      return (
                        <tr
                          className="click"
                          onClick={() => {
                            location.hash = "#campaign/" + c.id;
                          }}
                        >
                          <td>
                            <b>{esc(c.name)}</b>
                            <div className="muted tiny">{esc(c.window)}</div>
                          </td>
                          <td className="num">{n}</td>
                          <td className="num">{c.email.sent}</td>
                          <td className="num">{c.email.opened}</td>
                          <td className="num">{c.email.replied}</td>
                          <td className={"num " + (c.email.bounced ? "bad" : "")}>
                            {c.email.bounced}
                          </td>
                          <td>
                            <span
                              className={
                                "pill " +
                                (c.status === "Live"
                                  ? "green"
                                  : c.status === "Sent"
                                    ? "blue"
                                    : "grey")
                              }
                            >
                              {c.status}
                            </span>
                          </td>
                        </tr>
                      );
                    }),
                  )}
                </tbody>
              </table>
            </div>
            <div className="card">
              <div className="row">
                <h3>Who did what - last 48 hours</h3>
                <span className="sp"></span>
                <a href="#audit" className="small">
                  Full audit log
                </a>
              </div>
              {feed(8)}
            </div>
          </div>
          <div className="grid2" style={css("margin-top:14px")}>
            <div className="card">
              <h3>Restricted columns</h3>
              <p className="small muted" style={css("margin:0 0 8px")}>
                Columns only the two Super Admins can see today. Switch one on for a role when the
                product is ready to be discussed.
              </p>
              {keyed(
                S.DATASETS.domestic.cols
                  .filter((c) => c.confidential)
                  .map((c) => (
                    <div className="conf-row">
                      <div>
                        <b>{esc(c.label)}</b>
                        <div className="muted small">{esc(c.note || "")}</div>
                      </div>
                      <div className="small muted">RMs</div>
                      <button
                        className={"switch " + (c.access.RM !== "hidden" ? "on" : "")}
                        onClick={() => {
                          A.activateConf("domestic", c.key, "RM");
                        }}
                      ></button>
                    </div>
                  )),
              )}
            </div>
            <div className="card">
              <h3>Coverage by RM</h3>
              {svgBars(
                Object.values(S.USERS)
                  .filter((x) => ["SUPER", "RM"].includes(x.role))
                  .map((x) => ({
                    l: x.name,
                    v:
                      dom.filter((r) => r.rm1 === x.id || r.rm2 === x.id).length +
                      intl.filter((r) => r.rm1 === x.id).length,
                  })),
                "ink",
              )}
            </div>
          </div>
        </>,
      );
    }
    if (u.role === "RM" || u.role === "RH") {
      const rows = scopeRows("domestic").concat(scopeRows("intl"));
      const stale = rows.filter((r) => r.lastUpdateDays > 60);
      const tasks = myTasks().filter((t) => t.status !== "Done");
      const meets =
        Object.values(S.INTERACTIONS)
          .flat()
          .filter((i) => i.by === u.id && ["Meeting", "Call"].includes(i.type)).length + 11;
      return page(
        "#home",
        <>
          <div className="pagehead">
            <div>
              <h1>{u.role === "RM" ? "My book" : "Team - " + u.region}</h1>
              <p>
                {u.role === "RM"
                  ? "Only the investors where you are RM1 or RM2. Nothing else is visible to you, and nothing here can be exported."
                  : "Your region's investors and the RMs who cover them."}
              </p>
            </div>
            <span className="sp"></span>
            {u.role === "RM" ? (
              <a className="btn" href="#mobile">
                <Icon name={128241} />
                {" Log a meeting on the phone"}
              </a>
            ) : (
              <button
                className="btn"
                onClick={() => {
                  A.newTask();
                }}
              >
                + Directive
              </button>
            )}
            <a className="btn primary" href="#investors">
              Open my investors
            </a>
          </div>
          <div className="grid4">
            <div className="kpi">
              <div className="v">{rows.length}</div>
              <div className="l">
                {u.role === "RM" ? "Investors I cover" : "Investors in region"}
              </div>
              <div className="d">
                {rows.filter((r) => r.status === "Existing Investor").length}
                {" existing, "}
                {rows.filter((r) => r.status === "Prospect").length}
                {" prospects"}
              </div>
            </div>
            <div className="kpi green">
              <div className="v">{meets}</div>
              <div className="l">Meetings and calls - 30 days</div>
              <div className="d">target 24</div>
            </div>
            <div className="kpi orange">
              <div className="v">{stale.length}</div>
              <div className="l">Need a touch (60+ days)</div>
              <div className="d">
                {"oldest "}
                {Math.max(...rows.map((r) => r.lastUpdateDays))}
                {" days"}
              </div>
            </div>
            <div className="kpi">
              <div className="v">{tasks.length}</div>
              <div className="l">Open directives</div>
              <div className="d">
                {tasks.filter((t) => t.status === "Overdue").length}
                {" overdue"}
              </div>
            </div>
          </div>
          <div className="grid2" style={css("margin-top:14px")}>
            <div className="card">
              <h3>
                {"Directives for "}
                {u.role === "RM" ? "me" : "the team"}
              </h3>
              <table className="t">
                <tbody>
                  <tr>
                    <th>Investor</th>
                    <th>What</th>
                    <th>From</th>
                    {u.role === "RH" ? <th>To</th> : ""}
                    <th>Due</th>
                    <th></th>
                  </tr>
                  {keyed(
                    tasks.slice(0, 8).map((t) => {
                      const r = findRow(t.ds, t.rowId);
                      if (!r) return;
                      return (
                        <tr>
                          <td>
                            <a href={"#inv/" + t.ds + "/" + r.id}>{esc(rowName(r))}</a>
                            <div className="muted tiny">{esc(r.company)}</div>
                          </td>
                          <td>{esc(t.title)}</td>
                          <td>{uname(t.by)}</td>
                          {u.role === "RH" ? <td>{uname(t.to)}</td> : ""}
                          <td className="mono small">{t.due}</td>
                          <td>{statusPill(t.status)}</td>
                        </tr>
                      );
                    }),
                  )}
                </tbody>
              </table>
            </div>
            <div className="card">
              <h3>Need a touch</h3>
              <table className="t">
                <tbody>
                  <tr>
                    <th>Investor</th>
                    <th>Status</th>
                    <th>Last update</th>
                    <th>Days</th>
                  </tr>
                  {keyed(
                    stale
                      .sort((a, b) => b.lastUpdateDays - a.lastUpdateDays)
                      .slice(0, 8)
                      .map((r) => (
                        <tr
                          className="click"
                          onClick={() => {
                            A.gotoRow(r.id[0] === "D" ? "domestic" : "intl", r.id);
                          }}
                        >
                          <td>
                            <b>{esc(rowName(r))}</b>
                            <div className="muted tiny">{esc(r.company)}</div>
                          </td>
                          <td>
                            <span
                              className={
                                "pill " + (r.status === "Existing Investor" ? "green" : "blue")
                              }
                            >
                              {r.status}
                            </span>
                          </td>
                          <td className="mono small">{r.lastUpdate}</td>
                          <td className="num bad">{r.lastUpdateDays}</td>
                        </tr>
                      )),
                  )}
                </tbody>
              </table>
            </div>
          </div>{" "}
          {u.role === "RH" ? (
            <div className="card" style={css("margin-top:14px")}>
              <h3>
                {"RMs in "}
                {u.region}
              </h3>
              <table className="t">
                <tbody>
                  <tr>
                    <th>RM</th>
                    <th>Investors</th>
                    <th>Existing</th>
                    <th>Meetings 30d</th>
                    <th>Stale 60d+</th>
                    <th>Open tasks</th>
                  </tr>
                  {keyed(
                    Object.values(S.USERS)
                      .filter(
                        (x) => x.role === "RM" && (x.region === u.region || x.reportsTo === u.id),
                      )
                      .map((x) => {
                        const rr = S.DATASETS.domestic.rows.filter(
                          (r) => r.rm1 === x.id || r.rm2 === x.id,
                        );
                        return (
                          <tr>
                            <td>
                              <b>{x.name}</b>
                            </td>
                            <td className="num">{rr.length}</td>
                            <td className="num">
                              {rr.filter((r) => r.status === "Existing Investor").length}
                            </td>
                            <td className="num">{12 + (rr.length % 7)}</td>
                            <td className="num">
                              {rr.filter((r) => r.lastUpdateDays > 60).length}
                            </td>
                            <td className="num">
                              {S.TASKS.filter((t) => t.to === x.id && t.status !== "Done").length}
                            </td>
                          </tr>
                        );
                      }),
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            ""
          )}
        </>,
      );
    }
    if (u.role === "ADMIN") {
      return page(
        "#home",
        <>
          <div className="pagehead">
            <div>
              <h1>System console</h1>
              <p>
                The System Admin runs the system - users, imports, errors, backups, integrations -
                without reading the book. Names, emails, mobiles and notes are masked for this role;
                a temporary unmask needs a Super Admin and expires on its own.
              </p>
            </div>
            <span className="sp"></span>
            <button
              className="btn"
              onClick={() => {
                A.addUser();
              }}
            >
              + User
            </button>
            <a className="btn primary" href="#data">
              Import from Excel
            </a>
          </div>
          <div className="grid4">
            <div className="kpi">
              <div className="v">{Object.keys(S.USERS).length - 1}</div>
              <div className="l">Staff users</div>
              <div className="d">
                {Object.values(S.USERS).filter((x) => x.role === "RM").length}
                {" RMs, "}
                {Object.values(S.USERS).filter((x) => x.role === "RH").length}
                {" regional heads"}
              </div>
            </div>
            <div className="kpi blue">
              <div className="v">1,214</div>
              <div className="l">Investor logins - 30 days</div>
              <div className="d">OTP failures 1.8%</div>
            </div>
            <div className="kpi orange">
              <div className="v">3</div>
              <div className="l">Errors - 7 days</div>
              <div className="d">all email bounces, none in posting</div>
            </div>
            <div className="kpi ink">
              <div className="v">02:10</div>
              <div className="l">Last backup (today)</div>
              <div className="d">point-in-time restore 35 days</div>
            </div>
          </div>
          <div className="grid2" style={css("margin-top:14px")}>
            <div className="card">
              <h3>Integrations</h3>
              <table className="t">
                <tbody>
                  <tr>
                    <th>Service</th>
                    <th>Use</th>
                    <th>Status</th>
                  </tr>
                  <tr>
                    <td>Microsoft 365 (Entra ID)</td>
                    <td>Staff sign-in with the second factor, groups for roles</td>
                    <td>
                      <span className="pill green">Connected</span>
                    </td>
                  </tr>
                  <tr>
                    <td>Outlook</td>
                    <td>
                      Mails go from the sender's own mailbox; replies are filed on the investor's
                      timeline; calendar for meetings
                    </td>
                    <td>
                      <span className="pill green">Connected</span>
                    </td>
                  </tr>
                  <tr>
                    <td>SMS / WhatsApp OTP</td>
                    <td>Investor sign-in</td>
                    <td>
                      <span className="pill green">Connected</span>
                    </td>
                  </tr>
                  <tr>
                    <td>Speech to text</td>
                    <td>Voice notes after meetings (Hindi + English)</td>
                    <td>
                      <span className="pill green">Connected</span>
                    </td>
                  </tr>
                  <tr>
                    <td>Document watermarking</td>
                    <td>Per-recipient PDF, open tracking</td>
                    <td>
                      <span className="pill green">Connected</span>
                    </td>
                  </tr>
                  <tr>
                    <td>Fund administrator feed</td>
                    <td>Commitments, calls, NAV for the investor portal</td>
                    <td>
                      <span className="pill gold">Quarterly CSV</span>
                    </td>
                  </tr>
                  <tr>
                    <td>Email delivery</td>
                    <td>Campaign sends, bounce handling</td>
                    <td>
                      <span className="pill green">99.2% delivered</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="card">
              <div className="row">
                <h3>Data imports</h3>
                <span className="sp"></span>
                <a className="small" href="#data">
                  Import screen
                </a>
              </div>
              <table className="t">
                <tbody>
                  <tr>
                    <th>File</th>
                    <th>When</th>
                    <th className="num">Rows</th>
                    <th className="num">Rejects</th>
                    <th>Flags</th>
                  </tr>
                  {keyed(
                    S.IMPORTS.slice(0, 4).map((i) => (
                      <tr>
                        <td>{esc(i.file)}</td>
                        <td className="mono small">{i.when.slice(0, 11)}</td>
                        <td className="num">{i.read.toLocaleString("en-IN")}</td>
                        <td className="num">{i.rejected}</td>
                        <td className="small">{esc(i.note || "")}</td>
                      </tr>
                    )),
                  )}
                </tbody>
              </table>
              <div className="banner gold" style={css("margin-top:10px")}>
                <div>
                  <b>Pending:</b>
                  {
                    " unmask request for Name + Email on India (SCIBD), 2 hours, to resolve the 3 duplicate emails. Needs a Super Admin."
                  }
                </div>
              </div>
            </div>
          </div>
          <div className="grid2" style={css("margin-top:14px")}>
            <div className="card">
              <h3>Error log - 7 days</h3>
              <table className="t">
                <tbody>
                  <tr>
                    <th>When</th>
                    <th>Where</th>
                    <th>What</th>
                    <th>State</th>
                  </tr>
                  <tr>
                    <td className="mono small">19-Oct 10:05</td>
                    <td>Email</td>
                    <td>2 bounces on Hong Kong trip send - flagged Bounced in grid</td>
                    <td>
                      <span className="pill green">Handled</span>
                    </td>
                  </tr>
                  <tr>
                    <td className="mono small">17-Oct 16:40</td>
                    <td>Import</td>
                    <td>11 rows without Company skipped</td>
                    <td>
                      <span className="pill green">Handled</span>
                    </td>
                  </tr>
                  <tr>
                    <td className="mono small">15-Oct 09:12</td>
                    <td>OTP</td>
                    <td>Investor retried OTP 4 times (number changed)</td>
                    <td>
                      <span className="pill gold">Open - RM to update mobile</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="card">
              <h3>Review checklist - monthly mini-board</h3>
              <ul className="small" style={css("padding-left:16px;line-height:1.8")}>
                <li>
                  Access matrix reviewed, no stale grants (<a href="#access">open</a>)
                </li>
                <li>
                  Exports in the month: 2, both by a Super Admin, reasons recorded (
                  <a href="#audit">audit</a>)
                </li>
                <li>Users who have not signed in for 30 days: 0</li>
                <li>Backups verified by restore test: 04-Oct</li>
                <li>Duplicate investors merged: 3 pending</li>
              </ul>
            </div>
          </div>
        </>,
      );
    }
    return page("#home", "");
  };

  // ---------------- investor card ----------------
  PAGES.inv = (book, id) => {
    if (book !== "domestic" && book !== "intl") return page("#investors", <p>Not found</p>);
    const ds: BookKey = book;
    const r = findRow(ds, id);
    if (!r) return page("#investors", <p>Not found</p>);
    if (!scopeRows(ds).includes(r)) {
      logAudit("Access denied", r.company, "Tried to open an investor outside row scope");
      return page(
        "#investors",
        <div className="banner red">
          <div>
            <b>Not in your scope.</b>
            {" This investor is not covered by you. The attempt has been logged."}
          </div>
        </div>,
      );
    }
    logAudit("View card", r.company + " / " + rowName(r), "Opened investor card");
    const inter = (S.INTERACTIONS[id] || []).filter(
      (i) => !(i.vis === "private" && i.by !== me().id && role() !== "SUPER"),
    );
    const tasks = S.TASKS.filter((t) => t.rowId === id);
    const hist = S.AUDIT.filter(
      (a) =>
        a.target.includes(rowName(r)) &&
        [
          "Edit cell",
          "Bulk edit",
          "Directive",
          "Voice note",
          "Meeting",
          "Call",
          "Email sent",
        ].includes(a.action),
    );
    const tab = state.tab.inv || "timeline";
    const cols = visibleCols(ds);
    const prods = (r.products || "").split(", ").filter(Boolean);
    const holdings = prods.map((p) => ({
      p,
      c: p === prods[0] ? r.commitment : Math.round((r.commitment ?? 0) * 0.4 * 2) / 2,
      src: r.source,
    }));
    const others = Object.values(S.USERS)
      .filter((x) => ["RM", "RH", "SUPER"].includes(x.role) && x.id !== me().id)
      .slice(0, 4);
    return page(
      "#investors",
      <>
        {crumbs(["Investors", "#investors"], S.DATASETS[ds].short, rowName(r))}
        {
          <>
            <div className="card" style={css("margin-bottom:14px")}>
              <div className="row" style={css("align-items:flex-start;gap:16px")}>
                <div className="avatar" style={css("width:52px;height:52px;font-size:18px")}>
                  {rowName(r)
                    .split(" ")
                    .map((x) => x[0])
                    .join("")
                    .slice(0, 2)}
                </div>
                <div>
                  <h1>{esc(rowName(r))}</h1>
                  <div className="muted">
                    {esc(r.title)}
                    {" - "}
                    <b>{esc(r.company)}</b>
                    {r.group ? (
                      <>
                        {" - "}
                        <span className="pill grey">{esc(r.group)}</span>
                      </>
                    ) : (
                      ""
                    )}
                    {" - "}
                    {esc(r.location || r.city)}
                  </div>
                  <div className="row" style={css("margin-top:8px;flex-wrap:wrap")}>
                    <span
                      className={"pill " + (r.status === "Existing Investor" ? "green" : "blue")}
                    >
                      {r.status}
                    </span>
                    {r.source ? (
                      <span className={"pill " + (r.source === "Direct" ? "ink" : "purple")}>
                        {"Source: "}
                        {esc(r.source)}
                      </span>
                    ) : (
                      ""
                    )}
                    {r.potential ? (
                      <span className="pill gold">
                        {"Potential "}
                        {r.potential}
                      </span>
                    ) : (
                      ""
                    )}
                    <span className="pill grey">
                      {"RM1 "}
                      {uname(r.rm1) || "-"}
                    </span>
                    {r.rm2 ? (
                      <span className="pill grey">
                        {"RM2 "}
                        {uname(r.rm2)}
                      </span>
                    ) : (
                      ""
                    )}
                    {r.snfocus && role() === "SUPER" ? (
                      <span className="pill orange">
                        {"SN Focus "}
                        <Icon name={128274} />
                      </span>
                    ) : (
                      ""
                    )}
                    {r.elf && role() === "SUPER" ? (
                      <span className="pill orange">
                        {"Emerging Leaders "}
                        <Icon name={128274} />
                      </span>
                    ) : (
                      ""
                    )}
                  </div>
                </div>
                <span className="sp"></span>
                <div className="col" style={css("align-items:flex-end")}>
                  <div className="row">
                    <button
                      className="btn sm"
                      onClick={() => {
                        A.newTask([id], ds);
                      }}
                    >
                      + Directive
                    </button>
                    <button
                      className="btn sm"
                      onClick={() => {
                        state.ds = ds;
                        state.sel = new Set([id]);
                        A.emailSel();
                      }}
                    >
                      <Icon name={9993} />
                      {" Email"}
                    </button>
                    {role() === "RM" ? (
                      <a className="btn sm" href={"#mobile/" + ds + "/" + id}>
                        <Icon name={128241} />
                        {" Phone"}
                      </a>
                    ) : (
                      ""
                    )}
                  </div>
                  <div className="small muted">
                    {"Last update "}
                    <b>{r.lastUpdate}</b>
                    {" ("}
                    {r.lastUpdateDays}
                    {" days ago)"}
                  </div>
                </div>
              </div>
            </div>
            <div className="grid4" style={css("margin-bottom:14px")}>
              <div className="kpi orange">
                <div className="v">{r.commitment ? money(r.commitment) : "-"}</div>
                <div className="l">Total commitment</div>
                <div className="d">{prods.length ? prods.join(", ") : "no Samara product yet"}</div>
              </div>
              <div className="kpi">
                <div className="v">{r.fund4 || r.potential || "-"}</div>
                <div className="l">{r.fund4 !== undefined ? "Fund IV interest" : "Potential"}</div>
                <div className="d">
                  {r.status === "Existing Investor"
                    ? "cross-sell / top-up candidate"
                    : "acquisition pipeline"}
                </div>
              </div>
              <div className="kpi blue">
                <div className="v">{inter.length}</div>
                <div className="l">Interactions logged</div>
                <div className="d">
                  {inter.filter((i) => i.voice).length}
                  {" by voice"}
                </div>
              </div>
              <div
                className={"kpi " + (tasks.some((t) => t.status === "Overdue") ? "red" : "green")}
              >
                <div className="v">{tasks.filter((t) => t.status !== "Done").length}</div>
                <div className="l">Open directives</div>
                <div className="d">
                  {"next step "}
                  {r.nextStep || "-"}
                </div>
              </div>
            </div>
            <div className="grid2" style={css("grid-template-columns:1.4fr 1fr")}>
              <div>
                <div className="composer" style={css("margin-bottom:14px")}>
                  <div className="row" style={css("align-items:flex-start")}>
                    <button
                      className={"mic " + (state.rec ? "rec" : "")}
                      onClick={() => {
                        state.voiceUsed = true;
                        A.mic(id);
                      }}
                      title="Hold to speak"
                    >
                      <Icon name={127908} />
                    </button>
                    <div style={css("flex:1")}>
                      <div className="row">
                        <b>Log an update</b>
                        <span className="small muted" id="recS">
                          {state.rec
                            ? "Recording 0:00 - tap to stop"
                            : "Tap the mic the moment you are out of the meeting - or type"}
                        </span>
                      </div>
                      <textarea
                        id="mtext"
                        style={css(
                          "width:100%;margin-top:6px;border:1px solid var(--silver);border-radius:7px;padding:8px;min-height:70px",
                        )}
                        placeholder="What happened, who was there, what next"
                      ></textarea>
                      <div className="row" style={css("margin-top:8px;flex-wrap:wrap;gap:8px")}>
                        <DemoSelect
                          id="mtype"
                          className="sel"
                          style={css("height:30px;padding:3px 8px")}
                        >
                          <option>Meeting</option>
                          <option>Call</option>
                          <option>Email</option>
                          <option>Note</option>
                        </DemoSelect>
                        <span className="small muted">With:</span>
                        <div className="chips" id="att">
                          <span
                            className="chip on"
                            onClick={(event) => {
                              A.chip(event.currentTarget);
                            }}
                          >
                            {esc(rowName(r))}
                          </span>
                          <span
                            className="chip on"
                            onClick={(event) => {
                              A.chip(event.currentTarget);
                            }}
                          >
                            {me().name}
                          </span>
                          {keyed(
                            others.map((o) => (
                              <span
                                className="chip"
                                onClick={(event) => {
                                  A.chip(event.currentTarget);
                                }}
                              >
                                {o.name}
                              </span>
                            )),
                          )}
                        </div>
                      </div>
                      <div className="row" style={css("margin-top:8px;flex-wrap:wrap;gap:8px")}>
                        <input
                          id="mnext"
                          placeholder="Next step (creates a directive)"
                          style={css(
                            "flex:1;min-width:200px;border:1px solid var(--silver);border-radius:7px;padding:6px 8px",
                          )}
                        />
                        <input
                          id="mdate"
                          defaultValue={S.fmt(S.daysAhead(14))}
                          style={css(
                            "width:110px;border:1px solid var(--silver);border-radius:7px;padding:6px 8px",
                          )}
                        />
                        <DemoSelect
                          id="mwho"
                          className="sel"
                          style={css("height:30px;padding:3px 8px")}
                        >
                          <option value={me().id}>me</option>
                          {keyed(others.map((o) => <option value={o.id}>{o.name}</option>))}
                        </DemoSelect>
                        <DemoSelect
                          id="mprod"
                          className="sel"
                          style={css("height:30px;padding:3px 8px")}
                        >
                          <option value="">product</option>
                          {keyed(
                            S.PRODUCTS.filter((p) => p.public || role() === "SUPER").map((p) => (
                              <option>{p.code}</option>
                            )),
                          )}
                        </DemoSelect>
                        <DemoSelect
                          id="mvis"
                          className="sel"
                          style={css("height:30px;padding:3px 8px")}
                        >
                          <option value="team">Visible to RM1, RM2 and above</option>
                          <option value="private">Private - me and the Super Admins</option>
                        </DemoSelect>
                        <button
                          className="btn sm primary"
                          onClick={() => {
                            A.saveMeeting(ds, id);
                          }}
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="card pad0">
                  <div className="tabs" style={css("margin:10px 12px 0")}>
                    {keyed(
                      [
                        ["timeline", "Timeline"],
                        ["holdings", "Holdings and products"],
                        ["tasks", "Directives"],
                        ["fields", "Fields and history"],
                        ["docs", "Documents"],
                      ].map(([k, l]) => (
                        <a
                          className={tab === k ? "on" : ""}
                          onClick={() => {
                            A.tab("inv", k);
                          }}
                        >
                          {l}
                        </a>
                      )),
                    )}
                  </div>
                  <div style={css("padding:6px 16px 14px")}>
                    {" "}
                    {tab === "timeline" ? (
                      <div className="tl">
                        {childrenOr(
                          keyed(
                            inter.map((i) => (
                              <div className="ev">
                                <div className="d">
                                  {i.date}
                                  <br />
                                  <span
                                    className={
                                      "pill " +
                                      (i.type === "Meeting"
                                        ? "green"
                                        : i.type === "Directive"
                                          ? "orange"
                                          : i.type === "Document"
                                            ? "purple"
                                            : "grey")
                                    }
                                  >
                                    {i.type}
                                  </span>
                                </div>
                                <div className="t">
                                  <b>{uname(i.by)}</b>
                                  {i.voice ? (
                                    <>
                                      {" "}
                                      <span className="pill gold">voice note</span>
                                    </>
                                  ) : (
                                    ""
                                  )}
                                  {i.vis === "private" ? (
                                    <>
                                      {" "}
                                      <span className="pill red">private</span>
                                    </>
                                  ) : (
                                    ""
                                  )}
                                  <div>{esc(i.text)}</div>
                                  {i.attendees ? (
                                    <div className="muted small">
                                      {"With: "}
                                      {i.attendees.join(", ")}
                                    </div>
                                  ) : (
                                    ""
                                  )}
                                </div>
                              </div>
                            )),
                          ),
                          <p className="muted">No interactions yet.</p>,
                        )}
                      </div>
                    ) : (
                      ""
                    )}{" "}
                    {tab === "holdings" ? (
                      <>
                        <table className="t">
                          <tbody>
                            <tr>
                              <th>Product</th>
                              <th className="num">Commitment</th>
                              <th>Acquired via</th>
                              <th>Attribution</th>
                            </tr>
                            {childrenOr(
                              keyed(
                                holdings.map((h, i) => (
                                  <tr>
                                    <td>
                                      <b>{h.p}</b>
                                    </td>
                                    <td className="num">{money(h.c)}</td>
                                    <td>{esc(h.src)}</td>
                                    <td className="small">
                                      {i === 0
                                        ? h.src === "Direct"
                                          ? "Direct acquisition - RM1"
                                          : "Distributor acquisition - one-time fee"
                                        : "Cross-sell by RM - RM bonus plan"}
                                    </td>
                                  </tr>
                                )),
                              ),
                              <tr>
                                <td colSpan={4} className="muted">
                                  No Samara product yet - prospect.
                                </td>
                              </tr>,
                            )}
                          </tbody>
                        </table>
                        <h4 style={css("margin:14px 0 6px")}>Cross-sell and top-up pipeline</h4>
                        <table className="t">
                          <tbody>
                            <tr>
                              <th>Product</th>
                              <th>Stage</th>
                              <th>Owner</th>
                              <th>Note</th>
                            </tr>
                            {keyed(
                              S.PRODUCTS.filter(
                                (p) => (p.public || role() === "SUPER") && !prods.includes(p.code),
                              ).map((p) => (
                                <tr>
                                  <td>
                                    {p.code}
                                    {p.public ? (
                                      ""
                                    ) : (
                                      <>
                                        {" "}
                                        <span className="lock">
                                          <Icon name={128274} />
                                        </span>
                                      </>
                                    )}
                                  </td>
                                  <td>
                                    <span
                                      className={
                                        "pill " +
                                        (p.code === "Fund IV" && r.fund4 === "H" ? "green" : "grey")
                                      }
                                    >
                                      {p.code === "Fund IV"
                                        ? (
                                            {
                                              H: "Teaser shared",
                                              M: "Discussed",
                                              L: "Not now",
                                            } as Record<string, string>
                                          )[String(r.fund4)] || "Not started"
                                        : p.code === "Emerging Leaders"
                                          ? r.elf
                                            ? "Shortlisted"
                                            : "Not started"
                                          : "Not started"}
                                    </span>
                                  </td>
                                  <td>{uname(r.rm2 || r.rm1)}</td>
                                  <td className="small muted">{p.status}</td>
                                </tr>
                              )),
                            )}
                          </tbody>
                        </table>
                      </>
                    ) : (
                      ""
                    )}{" "}
                    {tab === "tasks" ? (
                      <table className="t">
                        <tbody>
                          <tr>
                            <th>What</th>
                            <th>From</th>
                            <th>To</th>
                            <th>Due</th>
                            <th>Status</th>
                            <th></th>
                          </tr>
                          {childrenOr(
                            keyed(
                              tasks.map((t) => (
                                <tr>
                                  <td>{esc(t.title)}</td>
                                  <td>{uname(t.by)}</td>
                                  <td>{uname(t.to)}</td>
                                  <td className="mono small">{t.due}</td>
                                  <td>{statusPill(t.status)}</td>
                                  <td>
                                    {t.status !== "Done" &&
                                    (t.to === me().id || role() === "SUPER") ? (
                                      <button
                                        className="btn xs"
                                        onClick={() => {
                                          A.taskStatus(t.id, "Done");
                                        }}
                                      >
                                        Mark done
                                      </button>
                                    ) : (
                                      ""
                                    )}
                                  </td>
                                </tr>
                              )),
                            ),
                            <tr>
                              <td colSpan={6} className="muted">
                                None
                              </td>
                            </tr>,
                          )}
                        </tbody>
                      </table>
                    ) : (
                      ""
                    )}{" "}
                    {tab === "fields" ? (
                      <div className="grid2">
                        <div>
                          <h4 style={css("margin-bottom:6px")}>All fields you can see</h4>
                          <table className="t">
                            <tbody>
                              {keyed(
                                cols.map((c) => (
                                  <tr>
                                    <td className="muted" style={css("width:45%")}>
                                      {esc(c.label)}
                                      {c.confidential ? (
                                        <>
                                          {" "}
                                          <span className="lock">
                                            <Icon name={128274} />
                                          </span>
                                        </>
                                      ) : (
                                        ""
                                      )}
                                    </td>
                                    <td>
                                      {colLevel(c) === "masked" ? (
                                        <span className="mask">••••••</span>
                                      ) : (
                                        esc(cellText(r, c)) || <span className="muted">-</span>
                                      )}
                                    </td>
                                  </tr>
                                )),
                              )}
                            </tbody>
                          </table>
                        </div>
                        <div>
                          <h4 style={css("margin-bottom:6px")}>Who changed what</h4>
                          <div className="tl">
                            {childrenOr(
                              keyed(
                                hist.map((a) => (
                                  <div className="ev" style={css("grid-template-columns:95px 1fr")}>
                                    <div className="d">{a.ts}</div>
                                    <div className="t">
                                      <b>{uname(a.user)}</b>
                                      {" - "}
                                      {a.action}
                                      {a.detail ? <div className="small">{esc(a.detail)}</div> : ""}
                                      {a.old || a.new ? (
                                        <div className="mono small">
                                          {esc(a.old) || "(blank)"}
                                          {" → "}
                                          {esc(a.new) || "(blank)"}
                                        </div>
                                      ) : (
                                        ""
                                      )}
                                    </div>
                                  </div>
                                )),
                              ),
                              <p className="muted small">No changes recorded yet.</p>,
                            )}
                          </div>
                        </div>
                      </div>
                    ) : (
                      ""
                    )}{" "}
                    {tab === "docs" ? (
                      <table className="t">
                        <tbody>
                          <tr>
                            <th>Document</th>
                            <th>Sent</th>
                            <th>Opened</th>
                            <th></th>
                          </tr>
                          {keyed(
                            S.DOCUMENTS.filter((d) => !d.confidential)
                              .slice(0, 3)
                              .map((d) => (
                                <tr>
                                  <td>
                                    <b>{esc(d.name)}</b>
                                    <div className="muted tiny">
                                      {d.type}
                                      {" - watermarked for "}
                                      {esc(r.company)}
                                    </div>
                                  </td>
                                  <td className="mono small">{d.date}</td>
                                  <td>
                                    {d.views ? (
                                      <span className="pill green">Yes</span>
                                    ) : (
                                      <span className="pill grey">No</span>
                                    )}
                                  </td>
                                  <td>
                                    <button
                                      className="btn xs"
                                      onClick={() => {
                                        A.docOpen(d.id);
                                      }}
                                    >
                                      Open
                                    </button>
                                  </td>
                                </tr>
                              )),
                          )}
                        </tbody>
                      </table>
                    ) : (
                      ""
                    )}{" "}
                  </div>
                </div>
              </div>
              <div className="col">
                <div className="card">
                  <h3>Contact</h3>
                  <div
                    className="kv small"
                    style={css("display:grid;grid-template-columns:auto 1fr;gap:6px 12px")}
                  >
                    <span className="muted">Email</span>
                    <span>
                      {colLevel(S.DATASETS[ds].cols.find((c) => c.key === "email")) === "masked" ? (
                        <span className="mask">••••••••</span>
                      ) : (
                        esc(r.email)
                      )}
                    </span>
                    {r.mobile ? (
                      <>
                        <span className="muted">Mobile</span>
                        <span>
                          {colLevel(S.DATASETS[ds].cols.find((c) => c.key === "mobile")) ===
                          "masked" ? (
                            <span className="mask">••••••</span>
                          ) : (
                            esc(r.mobile)
                          )}
                        </span>
                      </>
                    ) : (
                      ""
                    )}
                    <span className="muted">City</span>
                    <span>{esc(r.location || r.city)}</span>
                    {r.group ? (
                      <>
                        <span className="muted">Group</span>
                        <span>{esc(r.group)}</span>
                      </>
                    ) : (
                      ""
                    )}
                    <span className="muted">Portal</span>
                    <span>
                      {id === S.PORTAL.investor.id ? (
                        <span className="pill green">Active - last login 6 days ago</span>
                      ) : (
                        <span className="pill grey">Not invited</span>
                      )}
                    </span>
                  </div>
                </div>
                <div className="card">
                  <h3>Coverage</h3>
                  <div className="small">
                    <div className="row" style={css("padding:5px 0")}>
                      <div
                        className="avatar ink"
                        style={css("width:26px;height:26px;font-size:10px")}
                      >
                        {(S.USERS[r.rm1] || {}).initials || "-"}
                      </div>
                      <div>
                        <b>{uname(r.rm1) || "Unassigned"}</b>
                        <div className="muted tiny">Samara RM1 - owns the relationship</div>
                      </div>
                    </div>
                    {r.rm2 ? (
                      <div className="row" style={css("padding:5px 0")}>
                        <div
                          className="avatar ink"
                          style={css("width:26px;height:26px;font-size:10px")}
                        >
                          {S.USERS[r.rm2].initials}
                        </div>
                        <div>
                          <b>{uname(r.rm2)}</b>
                          <div className="muted tiny">Samara RM2 - day to day</div>
                        </div>
                      </div>
                    ) : (
                      ""
                    )}
                    {role() === "SUPER" || role() === "RH" ? (
                      <div className="hint" style={css("margin-top:6px")}>
                        Change RM1/RM2 by double-clicking the cell in the grid. Reassignment is
                        logged.
                      </div>
                    ) : (
                      ""
                    )}
                  </div>
                </div>
                <div className="card">
                  <h3>Lists this investor is on</h3>
                  <div className="chips">
                    {childrenOr(
                      keyed(
                        S.DATASETS[ds].cols
                          .filter((c) => c.campaign && r[c.key] && colLevel(c) !== "hidden")
                          .map((c) => (
                            <span className="chip on">
                              {esc(c.campaign)}
                              {" - "}
                              {r[c.key]}
                            </span>
                          )),
                      ),
                      <span className="muted small">None</span>,
                    )}
                  </div>
                </div>{" "}
                {id === S.PORTAL.investor.id ? (
                  <div className="card">
                    <h3>Portal queries</h3>
                    {keyed(
                      S.PORTAL.queries.map((q) => (
                        <div className="small">
                          <b>{q.id}</b> {esc(q.text)}
                          <div className="muted">
                            {q.status}
                            {q.by ? " by " + q.by : ""}
                          </div>
                          {q.status !== "Answered" ? (
                            <button
                              className="btn xs"
                              onClick={() => {
                                A.portalQueryReply(q.id);
                              }}
                            >
                              Reply
                            </button>
                          ) : (
                            ""
                          )}
                        </div>
                      )),
                    )}
                  </div>
                ) : (
                  ""
                )}
              </div>
            </div>
          </>
        }
      </>,
    );
  };

  // ---------------- tasks ----------------
  PAGES.tasks = () => {
    const ts = myTasks();
    const f = state.tab.tf || "open";
    const show = ts.filter((t) =>
      f === "all" ? true : f === "open" ? t.status !== "Done" : t.status === f,
    );
    return page(
      "#tasks",
      <>
        <div className="pagehead">
          <div>
            <h1>Directives and tasks</h1>
            <p>
              "Meet before 20 Dec, give the Fund 3B update" becomes a line here with an owner and a
              date, instead of a line in a note. Overdue ones surface on the MIS.
            </p>
          </div>
          <span className="sp"></span>
          {role() !== "RM" ? (
            <button
              className="btn primary"
              onClick={() => {
                A.newTask();
              }}
            >
              + New directive
            </button>
          ) : (
            ""
          )}
        </div>
        <div className="tbar">
          <div className="tabs">
            {keyed(
              [
                ["open", "Open"],
                ["Overdue", "Overdue"],
                ["In progress", "In progress"],
                ["Done", "Done"],
                ["all", "All"],
              ].map(([k, l]) => (
                <a
                  className={f === k ? "on" : ""}
                  onClick={() => {
                    A.tab("tf", k);
                  }}
                >
                  {l}
                </a>
              )),
            )}
          </div>
        </div>
        <div className="card pad0">
          <table className="t">
            <tbody>
              <tr>
                <th>Investor</th>
                <th>What</th>
                <th>Product</th>
                <th>From</th>
                <th>To</th>
                <th>Created</th>
                <th>Due</th>
                <th>Status</th>
                <th></th>
              </tr>
              {childrenOr(
                keyed(
                  show.map((t) => {
                    const r = findRow(t.ds, t.rowId);
                    if (!r) return;
                    return (
                      <tr>
                        <td>
                          <a href={"#inv/" + t.ds + "/" + r.id}>
                            <b>{esc(rowName(r))}</b>
                          </a>
                          <div className="muted tiny">{esc(r.company)}</div>
                        </td>
                        <td>{esc(t.title)}</td>
                        <td>{t.product || "-"}</td>
                        <td>{uname(t.by)}</td>
                        <td>{uname(t.to)}</td>
                        <td className="mono small">{t.created}</td>
                        <td className="mono small">{t.due}</td>
                        <td>{statusPill(t.status)}</td>
                        <td className="row">
                          {t.status !== "Done" ? (
                            <>
                              {t.status === "Open" ? (
                                <button
                                  className="btn xs"
                                  onClick={() => {
                                    A.taskStatus(t.id, "In progress");
                                  }}
                                >
                                  Start
                                </button>
                              ) : (
                                ""
                              )}
                              <button
                                className="btn xs"
                                onClick={() => {
                                  A.taskStatus(t.id, "Done");
                                }}
                              >
                                Done
                              </button>
                            </>
                          ) : (
                            ""
                          )}
                        </td>
                      </tr>
                    );
                  }),
                ),
                <tr>
                  <td colSpan={9} className="muted" style={css("padding:30px;text-align:center")}>
                    Nothing here
                  </td>
                </tr>,
              )}
            </tbody>
          </table>
        </div>
      </>,
    );
  };

  // ---------------- campaigns ----------------
  PAGES.campaigns = () =>
    page(
      "#campaigns",
      <>
        <div className="pagehead">
          <div>
            <h1>Campaigns, trips and events</h1>
            <p>
              A trip or an event is a column in the grid (Y / YY) plus an email that goes from the
              system. The list, the send, the opens and the bounces stay together, and every send is
              on each investor's timeline.
            </p>
          </div>
          <span className="sp"></span>
          {role() !== "RM" ? (
            <button
              className="btn primary"
              onClick={() => {
                state.ds = "intl";
                A.addCol();
              }}
            >
              + New trip / event column
            </button>
          ) : (
            ""
          )}
        </div>
        <div className="grid2">
          {keyed(
            S.CAMPAIGNS.map((c) => {
              const d = S.DATASETS[c.ds];
              const n = c.col
                ? d.rows.filter((r) => r[c.col ?? ""] && r[c.col ?? ""] !== "N").length
                : d.rows.filter((r) => (r.products || "").includes("SCGTF")).length;
              const e = c.email;
              return (
                <div className="card">
                  <div className="row">
                    <h3 style={css("margin:0")}>{esc(c.name)}</h3>
                    <span className="sp"></span>
                    <span
                      className={
                        "pill " +
                        (c.status === "Live" ? "green" : c.status === "Sent" ? "blue" : "grey")
                      }
                    >
                      {c.status}
                    </span>
                  </div>
                  <div className="small muted" style={css("margin:4px 0 10px")}>
                    {esc(c.window)}
                    {" - owner "}
                    {uname(c.owner)}
                    {" - "}
                    {d.short}
                    {c.col ? (
                      <>
                        {" - column "}
                        <b>{esc(d.cols.find((x) => x.key === c.col)?.label)}</b>
                      </>
                    ) : (
                      ""
                    )}
                    {c.watermark ? " - watermarked" : ""}
                  </div>
                  <div className="small">
                    <b>Criteria:</b> {esc(c.criteria)}
                  </div>
                  <div className="grid4" style={css("margin:10px 0;gap:8px")}>
                    <div className="stat">
                      <div className="v">{n}</div>
                      <div className="l">On list</div>
                    </div>
                    <div className="stat">
                      <div className="v">{e.sent}</div>
                      <div className="l">Sent</div>
                    </div>
                    <div className="stat">
                      <div className="v">{e.opened}</div>
                      <div className="l">Opened</div>
                    </div>
                    <div className="stat">
                      <div className={"v " + (e.bounced ? "bad" : "")}>
                        {e.replied}
                        {" / "}
                        {e.bounced}
                      </div>
                      <div className="l">Replied / bounced</div>
                    </div>
                  </div>
                  <div className="row">
                    <a className="btn sm" href={"#campaign/" + c.id}>
                      Open
                    </a>
                    <button
                      className="btn sm"
                      onClick={() => {
                        A.openCampaignInGrid(c.id);
                      }}
                    >
                      List in grid
                    </button>
                    {role() !== "RM" ? (
                      <button
                        className="btn sm primary"
                        onClick={() => {
                          state.ds = c.ds;
                          A.emailSel(c.id);
                        }}
                      >
                        <Icon name={9993} />
                        {" Send"}
                      </button>
                    ) : (
                      ""
                    )}
                  </div>
                </div>
              );
            }),
          )}
        </div>
      </>,
    );
  PAGES.campaign = (id) => {
    const c = S.CAMPAIGNS.find((x) => x.id === id);
    if (!c) return page("#campaigns", <p>Campaign unavailable.</p>);
    const d = S.DATASETS[c.ds];
    const rows = (
      c.col
        ? d.rows.filter((r) => r[c.col ?? ""] && r[c.col ?? ""] !== "N")
        : d.rows.filter((r) => (r.products || "").includes("SCGTF"))
    ).filter((r) => scopeRows(c.ds).includes(r));
    const st = (i: number) =>
      ["Opened", "Opened", "Replied", "Sent", "Opened", "Bounced", "Sent", "RSVP yes"][i % 8];
    return page(
      "#campaigns",
      <>
        {crumbs(["Campaigns", "#campaigns"], c.name)}
        {
          <>
            <div className="pagehead">
              <div>
                <h1>{esc(c.name)}</h1>
                <p>
                  {esc(c.criteria)}
                  {" - "}
                  {esc(c.window)}. Status per recipient below; a bounce writes POTENTIAL = Bounced
                  back to the grid so the contact gets fixed.
                </p>
              </div>
              <span className="sp"></span>
              <button
                className="btn"
                onClick={() => {
                  A.openCampaignInGrid(c.id);
                }}
              >
                Edit list in grid
              </button>
              {role() !== "RM" ? (
                <button
                  className="btn primary"
                  onClick={() => {
                    state.ds = c.ds;
                    A.emailSel(c.id);
                  }}
                >
                  <Icon name={9993} />
                  {" Send to list"}
                </button>
              ) : (
                ""
              )}
            </div>
            <div className="grid4" style={css("margin-bottom:14px")}>
              <div className="kpi orange">
                <div className="v">{rows.length}</div>
                <div className="l">On the list (your scope)</div>
              </div>
              <div className="kpi blue">
                <div className="v">{c.email.sent}</div>
                <div className="l">Sent</div>
              </div>
              <div className="kpi green">
                <div className="v">{c.email.opened}</div>
                <div className="l">Opened</div>
                <div className="d">
                  {c.email.sent ? Math.round((c.email.opened / c.email.sent) * 100) : 0}%
                </div>
              </div>
              <div className="kpi">
                <div className="v">
                  {c.email.replied}
                  {" / "}
                  {c.email.rsvp}
                </div>
                <div className="l">Replied / RSVP</div>
                <div className="d">
                  {c.email.bounced}
                  {" bounced"}
                </div>
              </div>
            </div>
            <div className="card pad0">
              <table className="t">
                <tbody>
                  <tr>
                    <th>#</th>
                    <th>Name</th>
                    <th>Company</th>
                    <th>City</th>
                    {c.col ? <th>{esc(d.cols.find((x) => x.key === c.col)?.label)}</th> : ""}
                    <th>RM</th>
                    <th>Email status</th>
                    <th>Slot / note</th>
                  </tr>
                  {keyed(
                    rows.map((r, i) => (
                      <tr
                        className="click"
                        onClick={() => {
                          A.gotoRow(c.ds, r.id);
                        }}
                      >
                        <td className="mono small">{i + 1}</td>
                        <td>
                          <b>{esc(rowName(r))}</b>
                        </td>
                        <td>{esc(r.company)}</td>
                        <td>{esc(r.city || r.location)}</td>
                        {c.col ? (
                          <td>
                            <b style={css("color:var(--navy)")}>{r[c.col]}</b>
                          </td>
                        ) : (
                          ""
                        )}
                        <td>{uname(r.rm1)}</td>
                        <td>
                          {c.email.sent ? (
                            <span
                              className={
                                "pill " +
                                (st(i) === "Bounced" ? "red" : st(i) === "Sent" ? "grey" : "green")
                              }
                            >
                              {st(i)}
                            </span>
                          ) : (
                            <span className="pill grey">Not sent</span>
                          )}
                        </td>
                        <td className="small muted">
                          {c.email.sent && st(i) === "RSVP yes"
                            ? "12 Nov, 10:30"
                            : c.email.sent && st(i) === "Replied"
                              ? "asked for deck first"
                              : ""}
                        </td>
                      </tr>
                    )),
                  )}
                </tbody>
              </table>
            </div>
          </>
        }
      </>,
    );
  };

  // ---------------- documents ----------------
  PAGES.documents = () =>
    page(
      "#documents",
      <>
        <div className="pagehead">
          <div>
            <h1>Documents</h1>
            <p>
              Quarterly letters, capital call notices, teasers. Each goes out as a per-recipient
              watermarked PDF; opens and downloads are counted; originals download only for the two
              Super Admins.
            </p>
          </div>
          <span className="sp"></span>
          {role() !== "RM" ? (
            <button
              className="btn primary"
              onClick={() => {
                toast(
                  "Upload: pick the PDF, choose the audience (a list, a fund, or named investors), toggle watermark and download, then send or publish to the portal.",
                );
              }}
            >
              + Upload
            </button>
          ) : (
            ""
          )}
        </div>
        <div className="card pad0">
          <table className="t">
            <tbody>
              <tr>
                <th>Document</th>
                <th>Type</th>
                <th>Date</th>
                <th>Audience</th>
                <th>Watermark</th>
                <th>Opened</th>
                <th>Downloads</th>
                <th>Owner</th>
                <th></th>
              </tr>
              {keyed(
                S.DOCUMENTS.filter((d) => !d.confidential || role() === "SUPER").map((d) => (
                  <tr>
                    <td>
                      <b>{esc(d.name)}</b>
                      {d.confidential ? (
                        <>
                          {" "}
                          <span className="lock">
                            <Icon name={128274} />
                          </span>
                        </>
                      ) : (
                        ""
                      )}
                    </td>
                    <td>{d.type}</td>
                    <td className="mono small">{d.date}</td>
                    <td className="small">{esc(d.audience)}</td>
                    <td>
                      {d.watermark ? (
                        <span className="pill green">Per recipient</span>
                      ) : (
                        <span className="pill grey">None</span>
                      )}
                    </td>
                    <td className="num">{d.views}</td>
                    <td className="num">{d.downloads}</td>
                    <td>{uname(d.owner)}</td>
                    <td>
                      <button
                        className="btn xs"
                        onClick={() => {
                          A.docOpen(d.id);
                        }}
                      >
                        Open
                      </button>
                    </td>
                  </tr>
                )),
              )}
            </tbody>
          </table>
        </div>
        <div className="grid2" style={css("margin-top:14px")}>
          <div className="card">
            <h3>Folder structure the team has today</h3>
            <table className="t">
              <tbody>
                <tr>
                  <th>OneDrive / SCGBD</th>
                  <th>Becomes</th>
                </tr>
                <tr>
                  <td>Draft Emails for Investor Reach Out</td>
                  <td>Email templates with merge fields</td>
                </tr>
                <tr>
                  <td>First 100 SCGTF</td>
                  <td>A saved view: Products Held contains SCGTF, sorted by commitment</td>
                </tr>
                <tr>
                  <td>Investor Notes</td>
                  <td>Timeline on each investor card</td>
                </tr>
                <tr>
                  <td>SCGTF Watermark</td>
                  <td>Watermark applied by the system per recipient</td>
                </tr>
                <tr>
                  <td>TF documents</td>
                  <td>Documents, audience = fund</td>
                </tr>
                <tr>
                  <td>Fund Raising master / SCIBD master</td>
                  <td>The two grids under Investors</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="card">
            <h3>Leakage controls</h3>
            <ul className="small" style={css("padding-left:16px;line-height:1.8")}>
              <li>
                Grid shows a faint watermark with the viewer's name for every role except Super
                Admin.
              </li>
              <li>
                Export and original download: the two Super Admins only, with reason, logged, and
                the other one is told.
              </li>
              <li>
                Documents open in the portal viewer with a per-investor watermark and a tracking id.
              </li>
              <li>
                Every view, including by staff, is an audit line (who, when, from where, how long).
              </li>
              <li>
                Sessions time out; copy-paste of masked cells is impossible because the value never
                reaches the browser.
              </li>
            </ul>
          </div>
        </div>
      </>,
    );

  // ---------------- access control ----------------
  PAGES.access = () => {
    const ro = role() !== "SUPER";
    const tab = state.tab.acc || "cols";
    const ds = state.tab.accds === "intl" ? "intl" : "domestic";
    const d = S.DATASETS[ds];
    const people = Object.values(S.USERS).filter((u) => u.role !== "INVESTOR");
    return page(
      "#access",
      <>
        <div className="pagehead">
          <div>
            <h1>Access control</h1>
            <p>
              {
                "Who sees which rows, who sees which columns, who may edit and who may upload a file. A Super Admin sets this in a table; every click is an audit line. "
              }
              {ro ? <b>Read-only for your role.</b> : ""}
            </p>
          </div>
        </div>
        <div className="tbar">
          <div className="tabs">
            {keyed(
              [
                ["cols", "Column access"],
                ["rows", "Row scope"],
                ["conf", "Restricted columns"],
                ["personal", "Personal columns"],
                ["upload", "Upload rights"],
                ["people", "People and roles"],
              ].map(([k, l]) => (
                <a
                  className={tab === k ? "on" : ""}
                  onClick={() => {
                    A.tab("acc", k);
                  }}
                >
                  {l}
                </a>
              )),
            )}
          </div>
          {tab === "cols" ? (
            <>
              <span className="sp"></span>
              <div className="tabs">
                {keyed(
                  Object.values(S.DATASETS).map((x) => (
                    <a
                      className={ds === x.key ? "on" : ""}
                      onClick={() => {
                        A.tab("accds", x.key);
                      }}
                    >
                      {x.short}
                    </a>
                  )),
                )}
              </div>
            </>
          ) : (
            ""
          )}
        </div>{" "}
        {tab === "cols" ? (
          <>
            <div className="card pad0">
              <table className="t">
                <tbody>
                  <tr>
                    <th>Column</th>
                    <th>Super Admin</th>
                    <th>Regional Head</th>
                    <th>Relationship Manager</th>
                    <th>System Admin</th>
                    <th>Exceptions</th>
                  </tr>
                  {keyed(
                    d.cols
                      .filter((c) => !c.owner)
                      .map((c) => (
                        <tr className={c.confidential ? "hl" : ""}>
                          <td>
                            <b>{esc(c.label)}</b>
                            {c.confidential ? (
                              <>
                                {" "}
                                <span className="lock">
                                  <Icon name={128274} />
                                  {" restricted"}
                                </span>
                              </>
                            ) : (
                              ""
                            )}
                            {c.campaign ? (
                              <>
                                {" "}
                                <span className="pill grey">list</span>
                              </>
                            ) : (
                              ""
                            )}
                            {c.system ? (
                              <>
                                {" "}
                                <span className="muted tiny">system</span>
                              </>
                            ) : (
                              ""
                            )}
                          </td>
                          <td>
                            <span className="acc edit">Edit</span>
                          </td>
                          {keyed(
                            (["RH", "RM", "ADMIN"] as const).map((r) => (
                              <td>
                                <span
                                  className={"acc " + c.access[r]}
                                  onClick={
                                    !ro
                                      ? (event) => {
                                          A.cycleAcc(ds, c.key, r, null, event.currentTarget);
                                        }
                                      : undefined
                                  }
                                >
                                  {cap(c.access[r])}
                                </span>
                              </td>
                            )),
                          )}
                          <td>
                            {c.grants
                              ? keyed(
                                  Object.entries(c.grants).map(([u, l]) => (
                                    <span className="pill blue">
                                      {uname(u)}
                                      {": "}
                                      {l}
                                    </span>
                                  )),
                                  " ",
                                )
                              : ""}
                            {ro ? (
                              ""
                            ) : (
                              <button
                                className="btn xs"
                                onClick={() => {
                                  A.colAccess(c.key, ds);
                                }}
                              >
                                per person
                              </button>
                            )}
                          </td>
                        </tr>
                      )),
                  )}
                </tbody>
              </table>
            </div>
            <div className="legend" style={css("margin-top:10px")}>
              <span>
                <span className="acc edit">Edit</span>
                {" change the value (on rows in scope)"}
              </span>
              <span>
                <span className="acc view">View</span>
                {" read only"}
              </span>
              <span>
                <span className="acc masked">Masked</span>
                {" sees that a value exists, not the value"}
              </span>
              <span>
                <span className="acc hidden">Hidden</span>
                {" column does not exist for this role"}
              </span>
              <span>Shaded rows are restricted columns.</span>
            </div>
          </>
        ) : (
          ""
        )}{" "}
        {tab === "rows" ? (
          <div className="grid2">
            {keyed(
              people.map((u) => (
                <div className="card">
                  <div className="row">
                    <div className="avatar ink">{u.initials}</div>
                    <div>
                      <b>{u.name}</b>
                      <div className="muted small">{u.title}</div>
                    </div>
                    <span className="sp"></span>
                    <span className={"rolechip " + (u.role === "SUPER" ? "super" : "")}>
                      {S.ROLE_NAME[u.role]}
                    </span>
                  </div>
                  <div className="field" style={css("margin:10px 0 0")}>
                    <label>Rows this person can see</label>
                    {u.role === "SUPER" ? (
                      <div className="small">
                        All rows, all datasets. Plus a "my book" view of the rows where this person
                        is RM1 or RM2.
                      </div>
                    ) : u.role === "ADMIN" ? (
                      <div className="small">
                        All rows for structure and support - with Name, Email, Mobile and Notes
                        masked.
                      </div>
                    ) : (
                      <DemoSelect
                        className="sel"
                        disabled={ro}
                        onChange={(event) => {
                          A.setScope(u.id, event.currentTarget.value);
                        }}
                      >
                        <option
                          value="rm12"
                          selected={(u.scope || (u.role === "RM" ? "rm12" : "region")) === "rm12"}
                        >
                          {"Rows where RM1 or RM2 = "}
                          {u.name}
                        </option>
                        <option value="rm1" selected={u.scope === "rm1"}>
                          {"Rows where RM1 = "}
                          {u.name}
                          {" only"}
                        </option>
                        <option
                          value="region"
                          selected={(u.scope || (u.role === "RM" ? "rm12" : "region")) === "region"}
                        >
                          {"All rows in region "}
                          {u.region}
                          {" + rows of RMs reporting to them"}
                        </option>
                        {keyed(
                          S.VIEWS.filter((view) => S.USERS[view.owner]?.role === "SUPER").map(
                            (view) => (
                              <option
                                value={"view:" + view.id}
                                selected={u.scope === "view:" + view.id}
                              >
                                Named list · {view.name}
                              </option>
                            ),
                          ),
                        )}
                      </DemoSelect>
                    )}
                  </div>
                  <div className="small muted" style={css("margin-top:8px")}>
                    {"Currently sees "}
                    <b>{scopeRows("domestic", u).length}</b>
                    {" India rows and "}
                    <b>{scopeRows("intl", u).length}</b>
                    {" international rows."}
                  </div>
                </div>
              )),
            )}
          </div>
        ) : (
          ""
        )}{" "}
        {tab === "conf" ? (
          <div className="card">
            <p className="small muted" style={css("margin:0 0 8px")}>
              A restricted column is created hidden for everyone except the two Super Admins. When a
              product is ready to be discussed, switch it on for a role or a named person; the
              switch is logged with the time.
            </p>
            {keyed(
              Object.values(S.DATASETS)
                .flatMap((x) =>
                  x.cols
                    .filter((c) => c.confidential)
                    .map((c) => ({
                      ds: x,
                      c,
                    })),
                )
                .map(({ ds: x, c }) => (
                  <div className="conf-row" style={css("grid-template-columns:1fr auto auto auto")}>
                    <div>
                      <b>{esc(c.label)}</b>{" "}
                      <span className="muted small">
                        {"- "}
                        {x.short}
                      </span>
                      <div className="muted small">{esc(c.note || "")}</div>
                    </div>
                    {keyed(
                      (["RH", "RM"] as const).map((r) => (
                        <div className="row small">
                          <span className="muted">{S.ROLE_NAME[r]}s</span>
                          <button
                            className={"switch " + (c.access[r] !== "hidden" ? "on" : "")}
                            disabled={ro}
                            onClick={() => {
                              A.activateConf(x.key, c.key, r);
                            }}
                          ></button>
                        </div>
                      )),
                    )}
                    {ro ? (
                      <span></span>
                    ) : (
                      <button
                        className="btn xs"
                        onClick={() => {
                          A.colAccess(c.key, x.key);
                        }}
                      >
                        named people
                      </button>
                    )}
                  </div>
                )),
            )}{" "}
            <div className="banner blue" style={css("margin-top:12px")}>
              <div>
                <b>Example.</b>
                {
                  ' "Samara Capital Emerging Leaders Fund" is in pre-launch. The column exists, Sumeet has marked 28 investors Y, and not one RM can see the column or even its header. On launch day a Super Admin flips the switch for RMs, and the audit log records the moment the product became visible.'
                }
              </div>
            </div>
          </div>
        ) : (
          ""
        )}{" "}
        {tab === "people" ? (
          <div className="card pad0">
            <div
              className="row"
              style={css("padding:10px 14px;border-bottom:1px solid var(--line)")}
            >
              <h3 style={css("margin:0")}>People</h3>
              <span className="sp"></span>
              {ro && role() !== "ADMIN" ? (
                ""
              ) : (
                <button
                  className="btn sm"
                  onClick={() => {
                    A.addUser();
                  }}
                >
                  + Add user
                </button>
              )}
            </div>
            <table className="t">
              <tbody>
                <tr>
                  <th>Name</th>
                  <th>Role</th>
                  <th>Region</th>
                  <th>Reports to</th>
                  <th>Row scope</th>
                  <th>Export</th>
                  <th>Restricted columns</th>
                  <th>Last sign-in</th>
                  <th>Sign-in</th>
                </tr>
                {keyed(
                  people.map((u) => (
                    <tr>
                      <td>
                        <b>{u.name}</b>
                        <div className="muted tiny">{u.email}</div>
                      </td>
                      <td>{S.ROLE_NAME[u.role]}</td>
                      <td>{u.region}</td>
                      <td>{uname(u.reportsTo) || (u.role === "SUPER" ? "-" : "Sumeet Narang")}</td>
                      <td className="small">
                        {u.role === "SUPER"
                          ? "All"
                          : u.role === "ADMIN"
                            ? "All (masked)"
                            : u.role === "RH"
                              ? "Region " + u.region
                              : "RM1 / RM2 = self"}
                      </td>
                      <td>
                        {u.role === "SUPER" ? (
                          <span className="ok">Yes</span>
                        ) : (
                          <span className="muted">No</span>
                        )}
                      </td>
                      <td>
                        {u.role === "SUPER"
                          ? "All"
                          : S.DATASETS.domestic.cols.filter(
                              (c) => c.confidential && colLevel(c, u) !== "hidden",
                            ).length || "None"}
                      </td>
                      <td className="mono small">
                        {u.isNew ? "Invited" : u.id === me().id ? "Now" : "Yesterday"}
                      </td>
                      <td>
                        <span className="pill grey">Microsoft 365 + MFA</span>
                      </td>
                    </tr>
                  )),
                )}
              </tbody>
            </table>
          </div>
        ) : (
          ""
        )}{" "}
        {tab === "personal" ? personalTab(ro) : ""}
        {tab === "upload" ? uploadTab(ro) : ""}
      </>,
    );
  };

  // ---------------- audit ----------------
  PAGES.audit = () => {
    const f = state.tab.auf || "";
    const q = (state.tab.auq || "").toLowerCase();
    const acts = [...new Set(S.AUDIT.map((a) => a.action))].sort();
    const rows = S.AUDIT.filter(
      (a) =>
        (!f || a.action === f) &&
        (!q || (a.target + a.detail + uname(a.user)).toLowerCase().includes(q)),
    );
    return page(
      "#audit",
      <>
        <div className="pagehead">
          <div>
            <h1>Audit log</h1>
            <p>
              Every sign-in, cell edit (old and new value), view of a card, export, access change,
              email and document open. Append-only - nobody, including a Super Admin, can edit or
              delete a line.
            </p>
          </div>
          <span className="sp"></span>
          <button
            className="btn"
            disabled={!canExport()}
            onClick={() => {
              logAudit("Export", "Audit log", rows.length + " lines");
              toast("Audit export logged");
            }}
          >
            ⇩ Export
          </button>
        </div>
        <div className="tbar">
          <div className="search">
            <Icon name={128269} />{" "}
            <input
              placeholder="Search investor, user, detail"
              defaultValue={esc(state.tab.auq || "")}
              onInput={(event) => {
                state.tab.auq = event.currentTarget.value;
                render();
                document.querySelector<HTMLInputElement>(".search input")?.focus();
              }}
            />
          </div>
          <DemoSelect
            className="sel"
            onChange={(event) => {
              A.tab("auf", event.currentTarget.value);
            }}
          >
            <option value="">All actions</option>
            {keyed(acts.map((a) => <option selected={f === a}>{a}</option>))}
          </DemoSelect>
          <span className="small muted">
            {rows.length}
            {" lines"}
          </span>
        </div>
        <div className="card pad0">
          <table className="t">
            <tbody>
              <tr>
                <th>When</th>
                <th>Who</th>
                <th>Action</th>
                <th>Where</th>
                <th>Detail</th>
                <th>Old</th>
                <th>New</th>
                <th>From</th>
              </tr>
              {keyed(
                rows.slice(0, 200).map((a) => (
                  <tr>
                    <td className="mono small" style={css("white-space:nowrap")}>
                      {a.ts}
                    </td>
                    <td>
                      <b>{uname(a.user)}</b>
                    </td>
                    <td>
                      <span
                        className={
                          "pill " +
                          (/blocked|denied/i.test(a.action)
                            ? "red"
                            : /Access|Export|export|column/i.test(a.action)
                              ? "orange"
                              : /Edit|Bulk/i.test(a.action)
                                ? "blue"
                                : "grey")
                        }
                      >
                        {a.action}
                      </span>
                    </td>
                    <td className="small">{esc(a.target)}</td>
                    <td className="small">{esc(a.detail)}</td>
                    <td className="mono small">{esc(a.old)}</td>
                    <td className="mono small">{esc(a.new)}</td>
                    <td className="small muted">{a.ip}</td>
                  </tr>
                )),
              )}
            </tbody>
          </table>
        </div>
      </>,
    );
  };

  // ---------------- MIS / board pack ----------------
  PAGES.mis = () => {
    const per = state.tab.mis || "m";
    const dom = S.DATASETS.domestic.rows,
      intl = S.DATASETS.intl.rows;
    const all = dom.concat(intl);
    const rms = Object.values(S.USERS).filter((u) => ["SUPER", "RM"].includes(u.role));
    const stage = [
      "Not contacted",
      "Contacted",
      "Meeting done",
      "Docs shared",
      "Commitment",
      "Funded",
    ];
    const pipe = S.PRODUCTS.filter((p) => p.public).map((p) => ({
      p: p.code,
      n: stage.map((s, i) =>
        Math.max(
          0,
          Math.round(
            ((p.code === "Fund IV" ? 90 : p.code === "Public Equity" ? 55 : 30) / (i + 1)) *
              (per === "m" ? 0.6 : 1),
          ),
        ),
      ),
    }));
    const src = ["Direct", "Avendus", "IIFL Wealth", "Referral", "Bank RM", "Conference"].map(
      (s) => ({
        l: s,
        v: dom.filter((r) => r.source === s && r.status === "Existing Investor").length,
      }),
    );
    const team = role() === "RH" ? rms.filter((u) => u.region === me().region) : rms;
    return page(
      "#mis",
      <>
        <div className="pagehead">
          <div>
            <h1>
              {role() === "ADMIN"
                ? "System MIS"
                : role() === "RH"
                  ? "Team MIS - " + me().region
                  : "MIS - mini board pack"}
            </h1>
            <p>
              What the monthly mini-MBR and the quarterly QBR read from. Numbers come straight from
              the grid, the tasks and the audit log - nobody prepares them.
            </p>
          </div>
          <span className="sp"></span>
          <div className="tabs">
            <a
              className={per === "m" ? "on" : ""}
              onClick={() => {
                A.tab("mis", "m");
              }}
            >
              Monthly - Oct 2026
            </a>
            <a
              className={per === "q" ? "on" : ""}
              onClick={() => {
                A.tab("mis", "q");
              }}
            >
              Quarterly - Q3 FY27
            </a>
          </div>
          <button
            className="btn"
            disabled={!canExport()}
            onClick={() => {
              logAudit(
                "Export",
                "Board pack",
                "PDF for " + (per === "m" ? "Oct-2026 MBR" : "Q3 FY27 QBR"),
              );
              toast("Board pack PDF generated and logged");
            }}
          >
            Board pack PDF
          </button>
        </div>{" "}
        {role() !== "ADMIN" ? (
          <>
            <div className="grid4">
              <div className="kpi">
                <div className="v">{all.length}</div>
                <div className="l">Universe</div>
                <div className="d">
                  {dom.filter((r) => r.status === "Existing Investor").length}
                  {" existing investors in India"}
                </div>
              </div>
              <div className="kpi green">
                <div className="v">
                  {Math.round((all.filter((r) => r.rm1).length / all.length) * 100)}%
                </div>
                <div className="l">Covered (has RM1)</div>
                <div className="d">target: top 2,000 fully covered in 12 months</div>
              </div>
              <div className="kpi blue">
                <div className="v">{per === "m" ? 84 : 231}</div>
                <div className="l">Meetings and calls</div>
                <div className="d">
                  {per === "m" ? "3.1 per RM per week" : "2.9 per RM per week"}
                </div>
              </div>
              <div className="kpi orange">
                <div className="v">{dom.filter((r) => r.lastUpdateDays > 90).length}</div>
                <div className="l">Stale 90+ days</div>
                <div className="d">
                  {S.TASKS.filter((t) => t.status === "Overdue").length}
                  {" overdue directive(s)"}
                </div>
              </div>
            </div>
            <div className="grid2" style={css("margin-top:14px")}>
              <div className="card">
                <h3>Activity by RM</h3>
                {svgBars(
                  team.map((u) => ({
                    l: u.name,
                    v: (per === "m" ? 9 : 26) + ((u.name.length * 3) % 11),
                    s: " mtgs",
                  })),
                  "ink",
                )}
                <div className="small muted">
                  {"Meetings and calls logged"}
                  {per === "m" ? " this month" : " this quarter"}. Voice-logged entries count the
                  same as typed.
                </div>
              </div>
              <div className="card">
                <h3>Coverage by RM</h3>
                <table className="t">
                  <tbody>
                    <tr>
                      <th>RM</th>
                      <th className="num">Investors</th>
                      <th className="num">Existing</th>
                      <th className="num">Stale 60d+</th>
                      <th className="num">Open tasks</th>
                      <th className="num">Overdue</th>
                    </tr>
                    {keyed(
                      team.map((u) => {
                        const rr = all.filter((r) => r.rm1 === u.id || r.rm2 === u.id);
                        return (
                          <tr>
                            <td>
                              <b>{u.name}</b>
                            </td>
                            <td className="num">{rr.length}</td>
                            <td className="num">
                              {rr.filter((r) => r.status === "Existing Investor").length}
                            </td>
                            <td
                              className={
                                "num " +
                                (rr.filter((r) => r.lastUpdateDays > 60).length > 10 ? "bad" : "")
                              }
                            >
                              {rr.filter((r) => r.lastUpdateDays > 60).length}
                            </td>
                            <td className="num">
                              {S.TASKS.filter((t) => t.to === u.id && t.status !== "Done").length}
                            </td>
                            <td
                              className={
                                "num " +
                                (S.TASKS.filter((t) => t.to === u.id && t.status === "Overdue")
                                  .length
                                  ? "bad"
                                  : "")
                              }
                            >
                              {
                                S.TASKS.filter((t) => t.to === u.id && t.status === "Overdue")
                                  .length
                              }
                            </td>
                          </tr>
                        );
                      }),
                    )}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="grid2" style={css("margin-top:14px")}>
              <div className="card">
                <h3>Pipeline by product and stage</h3>
                <table className="t">
                  <tbody>
                    <tr>
                      <th>Product</th>
                      {keyed(stage.map((s) => <th className="num">{s}</th>))}
                    </tr>
                    {keyed(
                      pipe.map((p) => (
                        <tr>
                          <td>
                            <b>{p.p}</b>
                          </td>
                          {keyed(p.n.map((n) => <td className="num">{n}</td>))}
                        </tr>
                      )),
                    )}
                  </tbody>
                </table>
                <div className="small muted" style={css("margin-top:6px")}>
                  Stage moves when a directive closes or a document is shared; it is not typed in.
                </div>
              </div>
              <div className="card">
                <h3>Acquisition source and cross-sell</h3>
                {svgBars(src, "")}
                <div className="small" style={css("margin-top:8px")}>
                  <b>
                    {"Cross-sell and top-up "}
                    {per === "m" ? "this month" : "this quarter"}:
                  </b>{" "}
                  {per === "m" ? 4 : 11}
                  {
                    " existing investors added a product through an RM (counts for the RM bonus plan). "
                  }
                  <b>New acquisitions:</b> {per === "m" ? 2 : 6}
                  {" direct, "}
                  {per === "m" ? 1 : 3}
                  {" via distributors (one-time distributor fee, RM takes over from day one)."}
                </div>
              </div>
            </div>
            <div className="grid2" style={css("margin-top:14px")}>
              <div className="card">
                <h3>Data hygiene</h3>
                <table className="t">
                  <tbody>
                    <tr>
                      <td>Rows with no RM1</td>
                      <td className="num">{all.filter((r) => !r.rm1).length}</td>
                    </tr>
                    <tr>
                      <td>Rows with no email</td>
                      <td className="num">{all.filter((r) => !r.email).length}</td>
                    </tr>
                    <tr>
                      <td>Bounced emails to fix</td>
                      <td className="num bad">
                        {intl.filter((r) => r.potential === "Bounced").length}
                      </td>
                    </tr>
                    <tr>
                      <td>Duplicate people (same email)</td>
                      <td className="num">3</td>
                    </tr>
                    <tr>
                      <td>Existing investors with no touch in 90 days</td>
                      <td className="num bad">
                        {
                          dom.filter(
                            (r) => r.status === "Existing Investor" && r.lastUpdateDays > 90,
                          ).length
                        }
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </>
        ) : (
          ""
        )}{" "}
        <div className="card">
          <h3>System and control</h3>
          <table className="t">
            <tbody>
              <tr>
                <td>
                  {"Staff sign-ins "}
                  {per === "m" ? "this month" : "this quarter"}
                </td>
                <td className="num">{per === "m" ? 312 : 901}</td>
              </tr>
              <tr>
                <td>Investor portal sign-ins</td>
                <td className="num">{per === "m" ? 1214 : 3380}</td>
              </tr>
              <tr>
                <td>Exports (all by a Super Admin)</td>
                <td className="num">{S.AUDIT.filter((a) => a.action === "Export").length}</td>
              </tr>
              <tr>
                <td>Blocked export attempts</td>
                <td className="num bad">
                  {S.AUDIT.filter((a) => a.action === "Export blocked").length}
                </td>
              </tr>
              <tr>
                <td>Access changes</td>
                <td className="num">
                  {S.AUDIT.filter((a) => a.action === "Access change").length}
                </td>
              </tr>
              <tr>
                <td>Restricted column unlocks</td>
                <td className="num">
                  {
                    S.AUDIT.filter(
                      (a) => a.action === "Access change" && /Emerging|SN Focus/.test(a.target),
                    ).length
                  }
                </td>
              </tr>
              <tr>
                <td>Errors (posting / integrations)</td>
                <td className="num">0 / 3</td>
              </tr>
              <tr>
                <td>Backup restore test</td>
                <td>
                  {"04-Oct-2026 "}
                  <span className="ok">pass</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        {role() === "ADMIN" ? "" : <></>}
      </>,
    );
  };

  // ---------------- users ----------------
  PAGES.users = () => {
    state.tab.acc = "people";
    return PAGES.access();
  };

  // ---------------- RM on the phone ----------------
  PAGES.mobile = (book, id) => {
    const ds: BookKey = book === "intl" ? "intl" : "domestic";
    const rows = scopeRows(ds);
    const r = id
      ? findRow(ds, id)
      : rows.find((x) => S.TASKS.some((t) => t.rowId === x.id && t.to === me().id)) || rows[0];
    if (!r || !rows.includes(r)) {
      return page("#mobile", <p>No investor in your book matches this selection.</p>);
    }
    const scr = state.tab.mob || "log";
    const body =
      scr === "log" ? (
        <>
          <h2>Log a meeting</h2>
          <div className="pcard soft">
            <div className="small muted">Investor</div>
            <b>{esc(rowName(r))}</b>
            <div className="small">
              {esc(r.company)}
              {" - "}
              {esc(r.location || r.city)}
            </div>
            <div className="small muted" style={css("margin-top:4px")}>
              {"Open directive: "}
              {esc(
                (S.TASKS.find((t) => t.rowId === r.id && t.status !== "Done") || {}).title ||
                  "none",
              )}
            </div>
          </div>
          <div className="pcard" style={css("text-align:center;padding:22px")}>
            <button
              className={"mic " + (state.rec ? "rec" : "")}
              style={css("width:72px;height:72px;font-size:28px;margin:0 auto")}
              onClick={() => {
                state.voiceUsed = true;
                A.mic(r.id);
              }}
            >
              <Icon name={127908} />
            </button>
            <div className="small muted" style={css("margin-top:10px")} id="recS">
              {state.rec ? "Recording 0:00 - tap to stop" : "Tap and speak - Hindi or English"}
            </div>
          </div>
          <textarea
            id="mtext"
            style={css(
              "border:1px solid var(--silver);border-radius:12px;padding:10px;min-height:110px;font-size:13px",
            )}
            placeholder="Transcript appears here. Edit if needed."
          ></textarea>
          <div className="small muted">Who was there</div>
          <div className="chips" id="att">
            <span
              className="chip on"
              onClick={(event) => {
                A.chip(event.currentTarget);
              }}
            >
              {esc(rowName(r))}
            </span>
            <span
              className="chip on"
              onClick={(event) => {
                A.chip(event.currentTarget);
              }}
            >
              {me().name}
            </span>
            <span
              className="chip"
              onClick={(event) => {
                A.chip(event.currentTarget);
              }}
            >
              Sumeet Narang
            </span>
          </div>
          <div className="small muted">Next step</div>
          <input
            id="mnext"
            className="pin"
            style={css("font-family:inherit;font-size:13px;letter-spacing:0")}
            placeholder="e.g. send Fund IV teaser"
          />
          <div className="row">
            <input
              id="mdate"
              className="pin"
              style={css("font-size:13px;letter-spacing:0")}
              defaultValue={S.fmt(S.daysAhead(14))}
            />
            <DemoSelect id="mwho" className="sel" style={css("flex:1")}>
              <option value={me().id}>me</option>
              <option value="sumeet">Sumeet Narang</option>
            </DemoSelect>
          </div>
          <DemoSelect id="mtype" style={css("display:none")}>
            <option>Meeting</option>
          </DemoSelect>
          <DemoSelect id="mprod" style={css("display:none")}>
            <option value=""></option>
          </DemoSelect>
          <DemoSelect id="mvis" style={css("display:none")}>
            <option value="team"></option>
          </DemoSelect>
          <button
            className="pbtn primary"
            onClick={() => {
              A.saveMeeting(ds, r.id);
              A.tab("mob", "done");
            }}
          >
            Save update
          </button>
        </>
      ) : scr === "done" ? (
        <>
          <div className="pcard dark">
            <h2>Saved</h2>
            <div className="small lbl" style={css("margin-top:6px")}>
              {esc(rowName(r))}
              {" - Last Update is now "}
              {S.fmt(S.TODAY)}. The Super Admins see it on their feed; the audit log has the entry.
            </div>
          </div>
          <button
            className="pbtn secondary"
            onClick={() => {
              A.tab("mob", "log");
            }}
          >
            Log another
          </button>
          <button
            className="pbtn secondary"
            onClick={() => {
              A.tab("mob", "book");
            }}
          >
            My book
          </button>
        </>
      ) : (
        <>
          <h2>My book</h2>
          <div className="small muted">
            {rows.length}
            {" investors"}
          </div>
          {keyed(
            rows.slice(0, 12).map((x) => (
              <div
                className="pcard"
                style={css("padding:10px 12px;cursor:pointer")}
                onClick={() => {
                  location.hash = "#mobile/" + ds + "/" + x.id;
                  A.tab("mob", "log");
                }}
              >
                <b>{esc(rowName(x))}</b>
                <div className="small muted">
                  {esc(x.company)}
                  {" - last "}
                  {x.lastUpdate}
                </div>
              </div>
            )),
          )}
        </>
      );
    return page(
      "#mobile",
      <>
        <div className="pagehead">
          <div>
            <h1>On the phone</h1>
            <p>
              The same system in the RM's pocket. The voice note the moment they step out of the
              meeting is the whole point - no "I will update the sheet tonight".
            </p>
          </div>
        </div>
        <div className="stage">
          <div className="phone">
            <div className="notch"></div>
            <div className="status">
              <span>9:41</span>
              <span>5G ▮▮▮</span>
            </div>
            <div className="ptop">
              <img src="/samara_logo.png" alt="Samara Capital" />
              <span className="sp"></span>
              <span className="small">{me().name}</span>
            </div>
            <div className="pscr">{body}</div>
            <div className="pnav">
              <a
                className={scr === "book" ? "on" : ""}
                onClick={() => {
                  A.tab("mob", "book");
                }}
              >
                <i>☰</i>My book
              </a>
              <a
                className={scr === "log" ? "on" : ""}
                onClick={() => {
                  A.tab("mob", "log");
                }}
              >
                <i>
                  <Icon name={127908} />
                </i>
                Log
              </a>
              <a
                onClick={() => {
                  location.hash = "#tasks";
                }}
              >
                <i>☑</i>Tasks
              </a>
              <a
                onClick={() => {
                  location.hash = "#home";
                }}
              >
                <i>👤</i>Me
              </a>
            </div>
          </div>
          <div className="sidecard">
            <h4>What happens on Save</h4>
            <ol>
              <li>
                Transcript becomes a timeline entry on the investor card, marked "voice note".
              </li>
              <li>
                Last Update on the row moves to today - the grid and the "stale" views update.
              </li>
              <li>The next step becomes a directive for the chosen person with a due date.</li>
              <li>One audit line: who, when, which investor, who was in the room.</li>
            </ol>
            <div className="small muted">
              Speech-to-text runs in the browser here; production uses a server-side model that
              handles Hindi-English mixed speech.
            </div>
          </div>
        </div>
      </>,
    );
  };
}
