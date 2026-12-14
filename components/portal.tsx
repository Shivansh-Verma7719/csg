import type { ReactNode } from "react";
import type { PortalActions, DemoContext } from "./demo-context";
import { css, Icon, keyed } from "./ui";

export function installPortal({
  $,
  A,
  PAGES,
  S,
  esc,
  logAudit,
  page,
  render,
  state,
  toast,
  uname,
}: DemoContext) {
  /* Samara Client Solutions - investor portal (phone) */
  Object.assign(A, {
    p(scr, arg) {
      state.portal = scr;
      state.parg = arg;
      render();
    },
    otpKey(k) {
      if (k === "x") state.otp = state.otp.slice(0, -1);
      else if (state.otp.length < 6) state.otp += k;
      if (state.otp.length === 6) {
        logAudit("Login", "Investor portal", "Mobile OTP verified");
        setTimeout(() => A.p("home"), 350);
      }
      render();
    },
    pDoc(i) {
      const d = S.PORTAL.docs[i];
      logAudit("Document viewed", d.name, "Investor portal, watermarked copy");
      A.p("doc", i);
    },
    pInterest(prod) {
      const r = S.PORTAL.investor;
      r.fund4 = prod === "Fund IV" ? "H" : r.fund4;
      (S.INTERACTIONS[r.id] = S.INTERACTIONS[r.id] || []).unshift({
        date: S.fmt(S.TODAY),
        by: "nandini",
        type: "Portal",
        text: `Expressed interest in ${prod} from the investor portal.`,
        system: true,
      });
      S.TASKS.unshift({
        id: "T" + Date.now(),
        ds: "domestic",
        rowId: r.id,
        title: `Portal lead: ${prod} - call within 2 working days`,
        by: "nandini",
        to: r.rm2 || r.rm1,
        due: S.fmt(S.daysAhead(2)),
        status: "Open",
        product: prod,
        created: S.fmt(S.TODAY),
      });
      logAudit(
        "Portal lead",
        r.company + " / " + r.name,
        `Interest in ${prod} - task created for ${uname(r.rm2 || r.rm1)}`,
      );
      toast(
        <>
          {"Noted. "}
          <b>{uname(r.rm2 || r.rm1)}</b>
          {" has a task to call within 2 working days."}
        </>,
      );
      render();
    },
    pQuery() {
      const t = $("#pq").value.trim();
      if (!t) return;
      const id = "Q-" + (1043 + S.PORTAL.queries.length);
      S.PORTAL.queries.unshift({
        id,
        date: S.fmt(S.TODAY),
        text: t,
        status: "With your RM",
        by: "",
      });
      const r = S.PORTAL.investor;
      S.TASKS.unshift({
        id: "T" + Date.now(),
        ds: "domestic",
        rowId: r.id,
        title: `Portal query ${id}: ${t.slice(0, 60)} - answer within 1 working day`,
        by: "nandini",
        to: r.rm2 || r.rm1,
        due: S.fmt(S.daysAhead(1)),
        status: "Open",
        product: "",
        created: S.fmt(S.TODAY),
      });
      logAudit("Query raised", r.company + " / " + r.name, t);
      A.p("query");
      toast(
        "Sent to Riya Mehta. SLA: one working day; it escalates to the Regional Head after that.",
      );
    },
    pRsvp(v) {
      const r = S.PORTAL.investor;
      r.aim27 = "Y";
      (S.INTERACTIONS[r.id] = S.INTERACTIONS[r.id] || []).unshift({
        date: S.fmt(S.TODAY),
        by: "nandini",
        type: "Portal",
        text: "RSVP for Annual Investor Meet 2027: " + v,
        system: true,
      });
      logAudit("RSVP", "AIM 2027", v);
      state.rsvp = v;
      render();
    },
    pConfirmCall() {
      logAudit(
        "Capital call acknowledged",
        "Fund 3B - Notice #7",
        "Wire instructions viewed and confirmed",
      );
      state.callOk = true;
      render();
    },
  } satisfies PortalActions);
  PAGES.portal = () => {
    const P = S.PORTAL;
    const inv = P.investor;
    const scr = state.portal || "login";
    const tot = (k: "nav" | "called" | "distributed" | "unfunded") =>
      P.holdings.reduce((a, h) => a + h[k], 0);
    const topbar = (title: string, back?: string) => (
      <div className="ptop">
        {back ? (
          <span
            className="back"
            onClick={() => {
              A.p(back);
            }}
          >
            ←
          </span>
        ) : (
          ""
        )}
        <img src="/samara_logo.png" alt="Samara Capital" />
        {title ? (
          <span style={css("font-weight:700;font-size:14px;margin-left:4px")}>{title}</span>
        ) : (
          ""
        )}
        <span className="sp"></span>
        {scr !== "login" && scr !== "otp" ? (
          <div className="avatar" style={css("width:26px;height:26px;font-size:10px")}>
            NR
          </div>
        ) : (
          ""
        )}
      </div>
    );
    const nav = (on: string) => (
      <div className="pnav">
        {keyed(
          (
            [
              ["home", <>⌂</>, "Home"],
              ["funds", <>▲</>, "Funds"],
              ["docs", <Icon name={128196} />, "Documents"],
              ["updates", <Icon name={128276} />, "Updates"],
              ["rm", <>👤</>, "Your RM"],
            ] as const
          ).map(([k, i, l]) => (
            <a
              className={on === k ? "on" : ""}
              onClick={() => {
                A.p(k);
              }}
            >
              <i>{i}</i>
              {l}
            </a>
          )),
        )}
      </div>
    );
    const wmdoc = (name: string) => (
      <div className="wmdoc">
        <div className="wmk">
          {"Prepared for "}
          {esc(inv.company)} {S.fmt(S.TODAY)}
          {" - id 7f3a-2c Strictly Confidential. Not for Distribution."}
        </div>
        <b style={css("font-size:12px;color:var(--navy)")}>{esc(name)}</b>
        <br />
        <br />
        Dear Investor,
        <br />
        <br />
        The quarter saw continued deployment across the portfolio. Net IRR and TVPI for the fund are
        set out in the table below together with the position of each investment.
        <br />
        <br />
        Capital called to date and the expected timing of the next drawdown are on page 3.
        <br />
        <br />
        Samara Capital Advisors
      </div>
    );
    let body: ReactNode = "",
      top: ReactNode = "",
      bottom: ReactNode = "";
    if (scr === "login") {
      top = topbar("");
      body = (
        <>
          <div style={css("margin-top:30px")}>
            <h2>Investor sign in</h2>
            <div className="muted small" style={css("margin-top:4px")}>
              No password to remember. Your registered mobile and a one-time code.
            </div>
          </div>
          <div className="pcard soft">
            <div className="small muted">Mobile number</div>
            <input
              className="pin"
              defaultValue="+91 98XXX 41207"
              readOnly={true}
              style={css("margin-top:6px")}
            />
          </div>
          <button
            className="pbtn primary"
            onClick={() => {
              A.p("otp");
            }}
          >
            Send OTP
          </button>
          <div className="small muted" style={css("text-align:center")}>
            {"By continuing you agree to Samara's terms. Number not registered? "}
            <a>Ask your RM</a>.
          </div>
        </>
      );
    } else if (scr === "otp") {
      top = topbar("", "login");
      const o = state.otp;
      body = (
        <>
          <h2>Enter the 6-digit code</h2>
          <div className="muted small">Sent by SMS and WhatsApp to +91 98XXX 41207</div>
          <div className="otp">
            {keyed(
              [0, 1, 2, 3, 4, 5].map((i) => (
                <span className={i === o.length ? "on" : ""}>{o[i] || ""}</span>
              )),
            )}
          </div>
          <div
            style={css("display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:8px")}
          >
            {keyed(
              ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "x"].map((k) =>
                k === "" ? (
                  <span></span>
                ) : (
                  <button
                    className="pbtn secondary"
                    style={css("padding:14px;font-size:18px")}
                    onClick={() => {
                      A.otpKey(k);
                    }}
                  >
                    {k === "x" ? <>⌫</> : k}
                  </button>
                ),
              ),
            )}
          </div>
          <div className="small muted" style={css("text-align:center")}>
            Any six digits work in this prototype. Resend in 0:28
          </div>
        </>
      );
    } else if (scr === "home") {
      top = topbar("");
      bottom = nav("home");
      body = (
        <>
          <div>
            <div className="muted small">{S.fmt(S.TODAY)}</div>
            <h2>Good morning, Nandini</h2>
            <div className="small muted">{esc(inv.company)}</div>
          </div>
          <div className="pcard dark">
            <div className="small lbl">
              {"Across "}
              {P.holdings.length}
              {" Samara funds"}
            </div>
            <div className="row" style={css("align-items:flex-end;margin-top:4px")}>
              <div>
                <div className="keynum">
                  {"INR "}
                  {tot("nav").toFixed(1)}
                  {" Cr"}
                </div>
                <div className="small lbl">
                  {"current value of INR "}
                  {tot("called").toFixed(1)}
                  {" Cr paid in"}
                </div>
              </div>
              <span className="sp"></span>
              <div style={css("text-align:right")}>
                <div style={css("font-size:18px;font-weight:700")}>
                  {(tot("nav") + tot("distributed")) / tot("called") >= 1 ? "+" : ""}
                  {(((tot("nav") + tot("distributed")) / tot("called") - 1) * 100).toFixed(0)}%
                </div>
                <div className="small lbl">
                  {"incl. INR "}
                  {tot("distributed").toFixed(1)}
                  {" Cr returned"}
                </div>
              </div>
            </div>
            <div className="small lbl" style={css("margin-top:10px;line-height:1.5")}>
              {"In plain words: you have put in INR "}
              {tot("called").toFixed(1)}
              {" Cr so far, received INR "}
              {tot("distributed").toFixed(1)}
              {" Cr back, and the rest is valued at INR "}
              {tot("nav").toFixed(1)}
              {" Cr as of 30-Sep-2026. INR "}
              {tot("unfunded").toFixed(1)}
              {" Cr of your commitment is yet to be called."}
            </div>
          </div>{" "}
          {P.docs.filter((d) => d.isNew).length ? (
            <div className="pcard new">
              <b>
                {P.docs.filter((d) => d.isNew).length}
                {" new documents"}
              </b>
              <div className="small">
                {P.docs
                  .filter((d) => d.isNew)
                  .map((d) => esc(d.name))
                  .join(" - ")}
              </div>
              <button
                className="pbtn primary"
                style={css("margin-top:8px;padding:9px")}
                onClick={() => {
                  A.p("docs");
                }}
              >
                Open
              </button>
            </div>
          ) : (
            ""
          )}{" "}
          <div className="small muted" style={css("margin-top:4px")}>
            Your funds
          </div>
          {keyed(
            P.holdings.map((h) => (
              <div
                className="pcard"
                style={css("cursor:pointer")}
                onClick={() => {
                  A.p("fund", h.code);
                }}
              >
                <div className="row">
                  <b>{h.code}</b>
                  <span className="pill grey">{h.vintage}</span>
                  <span className="sp"></span>
                  <span className="mono">{h.tvpi.toFixed(2)}x</span>
                </div>
                <div className="small muted">{h.fund}</div>
                <div className="kv" style={css("margin-top:8px")}>
                  <div>Commitment</div>
                  <div>
                    {"INR "}
                    {h.commitment.toFixed(1)}
                    {" Cr"}
                  </div>
                  <div>Called</div>
                  <div>
                    {"INR "}
                    {h.called.toFixed(1)}
                    {" Cr ("}
                    {Math.round((h.called / h.commitment) * 100)}%)
                  </div>
                  <div>Current value</div>
                  <div>
                    {"INR "}
                    {h.nav.toFixed(1)}
                    {" Cr"}
                  </div>
                  <div>Net IRR</div>
                  <div>{h.irr.toFixed(1)}%</div>
                </div>
              </div>
            )),
          )}{" "}
          <div className="pcard soft">
            <div className="row">
              <div className="avatar ink">RM</div>
              <div>
                <b>Riya Mehta</b>
                <div className="small muted">Your relationship manager</div>
              </div>
              <span className="sp"></span>
              <button
                className="pbtn secondary"
                style={css("width:auto;padding:8px 12px")}
                onClick={() => {
                  A.p("rm");
                }}
              >
                Contact
              </button>
            </div>
          </div>
        </>
      );
    } else if (scr === "funds") {
      top = topbar("Funds");
      bottom = nav("funds");
      body = (
        <>
          {keyed(
            P.holdings.map((h) => (
              <div
                className="pcard"
                style={css("cursor:pointer")}
                onClick={() => {
                  A.p("fund", h.code);
                }}
              >
                <div className="row">
                  <b>{h.fund}</b>
                </div>
                <div className="kv" style={css("margin-top:8px")}>
                  <div>Commitment</div>
                  <div>
                    {"INR "}
                    {h.commitment.toFixed(1)}
                    {" Cr"}
                  </div>
                  <div>Unfunded</div>
                  <div>
                    {"INR "}
                    {h.unfunded.toFixed(1)}
                    {" Cr"}
                  </div>
                  <div>TVPI / DPI</div>
                  <div>
                    {h.tvpi.toFixed(2)}
                    {"x / "}
                    {h.dpi.toFixed(2)}x
                  </div>
                  <div>Net IRR</div>
                  <div>{h.irr.toFixed(1)}%</div>
                </div>
              </div>
            )),
          )}
          {
            <div className="pcard soft">
              <b>Explore</b>
              <div className="small muted">Products open to existing investors</div>
              {keyed(
                S.PRODUCTS.filter(
                  (p) => p.public && !P.holdings.some((h) => h.code === p.code),
                ).map((p) => (
                  <div
                    className="row"
                    style={css("padding:8px 0;border-bottom:1px solid var(--line)")}
                  >
                    <div>
                      <b>{p.code}</b>
                      <div className="small muted">{p.name}</div>
                    </div>
                    <span className="sp"></span>
                    <button
                      className="pbtn secondary"
                      style={css("width:auto;padding:7px 10px;font-size:12px")}
                      onClick={() => {
                        A.pInterest(p.code);
                      }}
                    >
                      I am interested
                    </button>
                  </div>
                )),
              )}
            </div>
          }
        </>
      );
    } else if (scr === "fund") {
      const h = P.holdings.find((x) => x.code === state.parg) ?? P.holdings[0];
      top = topbar(h.code, "funds");
      bottom = nav("funds");
      body = (
        <>
          <h2>{h.fund}</h2>
          <div className="small muted">
            {"Vintage "}
            {h.vintage}
            {" - figures as of 30-Sep-2026, updated quarterly"}
          </div>
          <div className="pcard dark">
            <div className="kv" style={css("font-size:14px")}>
              <div>Commitment</div>
              <div>
                {"INR "}
                {h.commitment.toFixed(1)}
                {" Cr"}
              </div>
              <div>Paid in (called)</div>
              <div>
                {"INR "}
                {h.called.toFixed(1)}
                {" Cr"}
              </div>
              <div>Returned (distributions)</div>
              <div>
                {"INR "}
                {h.distributed.toFixed(1)}
                {" Cr"}
              </div>
              <div>Current value (NAV)</div>
              <div>
                {"INR "}
                {h.nav.toFixed(1)}
                {" Cr"}
              </div>
              <div>Yet to be called</div>
              <div>
                {"INR "}
                {h.unfunded.toFixed(1)}
                {" Cr"}
              </div>
            </div>
          </div>
          <div className="pcard">
            <b>How is it doing</b>
            <div className="kv" style={css("margin-top:8px")}>
              <div>
                {"TVPI "}
                <span className="helpdot" title="Total value / paid in">
                  ?
                </span>
              </div>
              <div>{h.tvpi.toFixed(2)}x</div>
              <div>
                {"DPI "}
                <span className="helpdot" title="Cash returned / paid in">
                  ?
                </span>
              </div>
              <div>{h.dpi.toFixed(2)}x</div>
              <div>RVPI</div>
              <div>{h.rvpi.toFixed(2)}x</div>
              <div>Net IRR</div>
              <div>{h.irr.toFixed(1)}%</div>
            </div>
            <div className="small muted" style={css("margin-top:8px;line-height:1.5")}>
              {"TVPI "}
              {h.tvpi.toFixed(2)}
              {"x means every rupee you paid in is worth INR "}
              {h.tvpi.toFixed(2)}
              {
                " today, counting what has come back and what is still invested. Early-year IRRs in private equity are usually low or negative (the J-curve) and rise as companies are sold."
              }
            </div>
          </div>
          <div className="pcard soft">
            <b>Next capital call</b>
            <div className="small">{h.nextCall}</div>
          </div>
          <button
            className="pbtn secondary"
            onClick={() => {
              A.p("docs");
            }}
          >
            Statements and letters
          </button>
        </>
      );
    } else if (scr === "docs") {
      top = topbar("Documents");
      bottom = nav("docs");
      body = (
        <>
          {
            <>
              <h2>Documents</h2>
              <div className="small muted">
                {"Each copy is watermarked for "}
                {esc(inv.company)}. Opens are recorded.
              </div>
            </>
          }
          {keyed(
            P.docs.map((d, i) => (
              <div
                className={"pcard " + (d.isNew ? "new" : "")}
                style={css("cursor:pointer")}
                onClick={() => {
                  A.pDoc(i);
                }}
              >
                <div className="row">
                  <b>{esc(d.name)}</b>
                  {d.isNew ? <span className="pill orange">New</span> : ""}
                </div>
                <div className="small muted">
                  {d.type}
                  {" - "}
                  {d.fund}
                  {" - "}
                  {d.date}
                </div>
              </div>
            )),
          )}
        </>
      );
    } else if (scr === "doc") {
      const d = P.docs[Number(state.parg ?? 0)];
      top = topbar("", "docs");
      bottom = nav("docs");
      body = (
        <>
          <h2 style={css("font-size:16px")}>{esc(d.name)}</h2>
          {d.type === "Capital call" ? (
            <div className="pcard new">
              <b>
                {"Capital call notice "}
                {P.capitalCall.notice}
              </b>
              <div className="kv" style={css("margin-top:8px")}>
                <div>Fund</div>
                <div style={css("font-family:inherit")}>Fund 3B</div>
                <div>Amount due</div>
                <div>
                  {"INR "}
                  {P.capitalCall.amount.toFixed(2)}
                  {" Cr"}
                </div>
                <div>Due date</div>
                <div>{P.capitalCall.due}</div>
              </div>
              <div className="small muted" style={css("margin-top:6px")}>
                {P.capitalCall.note}
              </div>
              <div className="small" style={css("margin-top:8px")}>
                <b>Wire instructions</b>
                <div className="mono small">
                  Samara AIF 3B - Collection A/c
                  <br />
                  HDFC Bank, Nariman Point
                  <br />
                  A/c 5020 00XX XX41 - IFSC HDFC0000060
                </div>
              </div>
              {state.callOk ? (
                <div className="pill green" style={css("margin-top:8px")}>
                  Acknowledged - your RM has been informed
                </div>
              ) : (
                <button
                  className="pbtn primary"
                  style={css("margin-top:10px")}
                  onClick={() => {
                    A.pConfirmCall();
                  }}
                >
                  I have seen the wire instructions
                </button>
              )}
            </div>
          ) : (
            ""
          )}
          {wmdoc(d.name)}
          <div className="row">
            <button
              className="pbtn secondary"
              onClick={() => {
                logAudit("Download", esc(d.name), "Investor downloaded watermarked copy");
                toast("Downloaded - watermarked for " + esc(inv.company) + ", logged");
              }}
            >
              ⇩ Download (watermarked)
            </button>
          </div>
          <div className="small muted">
            Downloads are allowed for your own statements and notices. The file carries your name
            and a tracking id.
          </div>
        </>
      );
    } else if (scr === "updates") {
      top = topbar("Updates");
      bottom = nav("updates");
      body = (
        <>
          {<h2>Updates</h2>}
          {keyed(
            P.updates.map((u) => (
              <div className="pcard">
                <b>{esc(u.title)}</b>
                <div className="small muted">{u.date}</div>
                <div className="small" style={css("margin-top:6px")}>
                  {esc(u.body)}
                </div>
                {u.rsvp ? (
                  state.rsvp ? (
                    <div className="pill green" style={css("margin-top:8px")}>
                      {"RSVP: "}
                      {state.rsvp}
                    </div>
                  ) : (
                    <div className="row" style={css("margin-top:8px")}>
                      <button
                        className="pbtn primary"
                        style={css("padding:9px")}
                        onClick={() => {
                          A.pRsvp("Attending");
                        }}
                      >
                        Attending
                      </button>
                      <button
                        className="pbtn secondary"
                        style={css("padding:9px")}
                        onClick={() => {
                          A.pRsvp("Not this time");
                        }}
                      >
                        Not this time
                      </button>
                    </div>
                  )
                ) : (
                  ""
                )}
                {u.interest ? (
                  <button
                    className="pbtn secondary"
                    style={css("margin-top:8px;padding:9px")}
                    onClick={() => {
                      A.pInterest(u.interest);
                    }}
                  >
                    {"Send me the "}
                    {u.interest}
                    {" note"}
                  </button>
                ) : (
                  ""
                )}
              </div>
            )),
          )}
        </>
      );
    } else if (scr === "rm") {
      top = topbar("Your RM");
      bottom = nav("rm");
      body = (
        <>
          <div className="pcard">
            <div className="row">
              <div className="avatar ink" style={css("width:48px;height:48px;font-size:16px")}>
                RM
              </div>
              <div>
                <h2 style={css("font-size:17px")}>Riya Mehta</h2>
                <div className="small muted">Relationship Manager, Mumbai</div>
                <div className="small muted">Sumeet Narang - senior coverage</div>
              </div>
            </div>
            <div className="row" style={css("margin-top:12px")}>
              <button className="pbtn secondary" style={css("padding:10px")}>
                <Icon name={128222} />
                {" Call"}
              </button>
              <button className="pbtn secondary" style={css("padding:10px")}>
                WhatsApp
              </button>
              <button className="pbtn secondary" style={css("padding:10px")}>
                Email
              </button>
            </div>
          </div>
          <div className="pcard soft">
            <b>Next with Samara</b>
            <div className="small" style={css("margin-top:4px")}>
              Call in the second week of November - Fund IV teaser and the Public Equity note.
            </div>
          </div>
          <div className="pcard">
            <b>Raise a query</b>
            <div className="small muted">
              Answered by your RM within one working day; escalates automatically after that.
            </div>
            <textarea
              id="pq"
              style={css(
                "width:100%;border:1px solid var(--silver);border-radius:10px;padding:10px;min-height:70px;margin-top:8px;font-size:13px",
              )}
              placeholder="e.g. I have not received the tax statement for FY26"
            ></textarea>
            <button
              className="pbtn primary"
              style={css("margin-top:8px;padding:10px")}
              onClick={() => {
                A.pQuery();
              }}
            >
              Send
            </button>
          </div>
          <button
            className="pbtn secondary"
            onClick={() => {
              A.p("query");
            }}
          >
            {"My queries ("}
            {P.queries.length})
          </button>
        </>
      );
    } else if (scr === "query") {
      top = topbar("My queries", "rm");
      bottom = nav("rm");
      body = keyed(
        P.queries.map((q) => (
          <div className="pcard">
            <div className="row">
              <b>{q.id}</b>
              <span className={"pill " + (q.status === "Answered" ? "green" : "gold")}>
                {q.status}
              </span>
              <span className="sp"></span>
              <span className="small muted">{q.date}</span>
            </div>
            <div className="small" style={css("margin-top:6px")}>
              {esc(q.text)}
            </div>
            {q.answer ? (
              <div className="pcard soft" style={css("margin-top:8px;padding:10px")}>
                <div className="small">
                  <b>{q.by}:</b> {esc(q.answer)}
                </div>
              </div>
            ) : (
              ""
            )}
          </div>
        )),
      );
    }
    const guide = {
      login: [
        "Mobile, not email",
        "Investors do not remember portal passwords. The registered mobile plus an OTP by SMS and WhatsApp is the whole sign-in.",
      ],
      otp: [
        "OTP",
        "Six digits, 5-minute expiry, three attempts. Failed attempts show up on the System Admin console.",
      ],
      home: [
        "Two minutes, phone in hand",
        "The 80 percent visit: how is my money doing, in one number and one plain sentence, then each fund. New documents are the only thing that shouts.",
      ],
      funds: [
        "Cross-sell without a pitch",
        '"I am interested" creates a task for the RM with a 2-day SLA and shows as a portal lead on the MIS. Nothing is sold inside the app.',
      ],
      fund: [
        "Institutional and plain language",
        'TVPI, DPI, RVPI, IRR for the CIO; one sentence under them for the family member who asks "is it doing well".',
      ],
      docs: [
        "Watermarked, counted",
        "Every copy says who it was prepared for and carries a tracking id. The RM sees who opened what, when.",
      ],
      doc: [
        "Capital call",
        "The time-sensitive job: amount, date, wire instructions, one acknowledgement button - and the RM is told.",
      ],
      updates: [
        "Events from the system",
        "AIM 2027 RSVP writes Y into the AIM'27 column in the grid. The investor meet list builds itself.",
      ],
      rm: [
        "Servicing with an SLA",
        "A query is a task for the RM, due in one working day, escalating to the Regional Head. Nothing disappears into email.",
      ],
      query: [
        "Queries",
        "The investor sees status and the answer; the RM sees the same query on the investor card.",
      ],
    }[scr] || ["", ""];
    return page(
      "#portal",
      <>
        <div className="pagehead">
          <div>
            <h1>Investor portal</h1>
            <p>
              {"What "}
              {esc(inv.name)}
              {" (CIO, "}
              {esc(inv.company)}) sees. Same database as the grid - the holdings, documents and RM
              come from the same rows.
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
            {top}
            <div className="pscr">{body}</div>
            {bottom}
          </div>
          <div className="sidecard">
            <h4>{guide[0]}</h4>
            <p style={css("margin:0 0 10px")}>{guide[1]}</p>
            <h4>Screens</h4>
            <ol>
              {keyed(
                [
                  ["login", "Sign in (mobile)"],
                  ["otp", "OTP"],
                  ["home", "Home - all funds"],
                  ["fund", "Fund detail"],
                  ["docs", "Documents"],
                  ["doc", "Capital call notice"],
                  ["updates", "Updates and RSVP"],
                  ["funds", "Explore - new products"],
                  ["rm", "Your RM and queries"],
                ].map(([k, l]) => (
                  <li>
                    <a
                      onClick={() => {
                        A.p(k, k === "fund" ? "SCGTF" : k === "doc" ? 1 : "");
                      }}
                      style={css(scr === k ? "font-weight:700;text-decoration:underline" : "")}
                    >
                      {l}
                    </a>
                  </li>
                )),
              )}
            </ol>
          </div>
        </div>
      </>,
    );
  };
}
