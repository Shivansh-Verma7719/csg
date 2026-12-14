import { css, DemoSelect, Icon } from "../../src/prototype/ui";
import "./design.css";

export const metadata = { title: "Design file" };

export default function Design() {
  return (
    <div className="wrap">
      <div className="hdr">
        <a href="/">
          <img className="logo" src="/samara_logo.png" alt="Samara Capital" />
        </a>
        <nav>
          <a href="/">Prototype</a>
          <a className="on" href="/design">
            Design file
          </a>
        </nav>
        <span className="sp"></span>
        <div className="who">
          <span className="rolechip">Internal</span>
        </div>
      </div>
      <div className="ds">
        <div className="pagehead">
          <div>
            <h1>Design file</h1>
            <p>
              {
                "How the Client Solutions Group screens carry the Samara Capital Group brand. The values are those of the SCG brand manual of October 2026, restated for a screen. Every screen in the prototype reads them from "
              }
              <code className="k">tokens.css</code>
              {"; the components on this page are in "}
              <code className="k">app.css</code>. A new screen is built from these and nothing else.
            </p>
          </div>
        </div>
        <section>
          <h2>1. Colour</h2>
          <p className="lead">
            Navy carries the page. Orange is emphasis only, about 3 percent of any screen: the short
            rule above a title, the active tab, one key number. Everything else is ink on white with
            grey rules.
          </p>
          <div className="sw">
            <div>
              <i style={css("background:#17375E")}></i>
              <b>Navy</b>
              <code>#17375E --navy</code>
              <span>Titles, table headers, primary buttons, primary data</span>
            </div>
            <div>
              <i style={css("background:#EF7E2D")}></i>
              <b>Orange</b>
              <code>#EF7E2D --orange</code>
              <span>Emphasis only. Never a fill behind white text, never body text</span>
            </div>
            <div>
              <i style={css("background:#231F1F")}></i>
              <b>Ink</b>
              <code>#231F1F --ink</code>
              <span>Body text</span>
            </div>
            <div>
              <i style={css("background:#79797A")}></i>
              <b>Slate</b>
              <code>#79797A --slate</code>
              <span>Captions, footers, secondary labels</span>
            </div>
            <div>
              <i style={css("background:#B9B9B9")}></i>
              <b>Silver</b>
              <code>#B9B9B9 --silver</code>
              <span>Control borders, inactive, placeholder</span>
            </div>
            <div>
              <i style={css("background:#D9D9D9")}></i>
              <b>Line grey</b>
              <code>#D9D9D9 --line</code>
              <span>Rules, borders, dividers</span>
            </div>
            <div>
              <i style={css("background:#F2F2F2")}></i>
              <b>Mist</b>
              <code>#F2F2F2 --mist</code>
              <span>Light panels, page furniture</span>
            </div>
            <div>
              <i style={css("background:#FFFFFF")}></i>
              <b>White</b>
              <code>#FFFFFF --white</code>
              <span>Background. The logo sits only on white</span>
            </div>
            <div>
              <i style={css("background:#5B7FA6")}></i>
              <b>Steel</b>
              <code>#5B7FA6 --steel</code>
              <span>Second series in a chart</span>
            </div>
            <div>
              <i style={css("background:#9DB3CC")}></i>
              <b>Sky</b>
              <code>#9DB3CC --sky</code>
              <span>Third series in a chart</span>
            </div>
            <div>
              <i style={css("background:#EDF1F6")}></i>
              <b>Navy tint</b>
              <code>#EDF1F6 --navy-tint</code>
              <span>Selected row; a restricted or personal column; the column in question</span>
            </div>
            <div>
              <i style={css("background:linear-gradient(90deg,#2E7D32 50%,#C0392B 50%)")}></i>
              <b>Positive, negative</b>
              <code>#2E7D32 #C0392B</code>
              <span>Status only, sparingly, always with a word beside it</span>
            </div>
          </div>
        </section>
        <section>
          <h2>2. Type</h2>
          <p className="lead">
            Roboto only. Bold for titles and emphasis, Regular for everything else. Sentence case,
            left-aligned. Nothing below 11 px (8 pt).
          </p>
          <div className="type">
            <div>
              <b style={css("font-size:24px;color:var(--navy)")}>Page title in sentence case</b>
              <span>24 px Bold, navy, short orange rule above</span>
            </div>
            <div>
              <b style={css("font-size:17px;color:var(--navy)")}>Section heading</b>
              <span>17 px Bold, navy</span>
            </div>
            <div>
              <b style={css("font-size:14px;color:var(--navy)")}>Card heading</b>
              <span>14 px Bold, navy</span>
            </div>
            <div>
              <span style={css("font-size:13.5px;color:var(--ink)")}>
                Body text. An RM sees the rows of their own book and nothing else.
              </span>
              <span>13.5 px Regular, ink</span>
            </div>
            <div>
              <span style={css("font-size:12px")}>Caption, hint, secondary label</span>
              <span>12 px Regular, slate</span>
            </div>
            <div>
              <b style={css("font-size:30px;color:var(--navy)")}>INR 500 Cr</b>
              <span>Key number: 30 px Bold, navy. One in a row may be orange</span>
            </div>
          </div>
        </section>
        <section>
          <h2>3. Logo</h2>
          <p className="lead">
            {"One master file, "}
            <code className="k">samara_logo.png</code>. It is never redrawn, recoloured, stretched
            or placed on a colour or a photograph.
          </p>
          <div className="two">
            <div className="logo-ok">
              <img src="/samara_logo.png" alt="Samara Capital" />
            </div>
            <ul className="rule">
              <li>On white only. Clear space around it of at least half its height.</li>
              <li>
                Top left of the application header at 30 px high; on the sign-in screen at 54 px.
              </li>
              <li>
                No white version, no single-colour version, no monogram cut from it. The favicon is
                a plain navy tile with SC.
              </li>
              <li>
                Names in text: Samara Capital Group (SCG), SCIPE, Samara Capital Global Technology
                Fund (SCGTF).
              </li>
            </ul>
          </div>
        </section>
        <section>
          <h2>4. Numbers and words</h2>
          <p className="lead">
            The conventions of the brand manual, used in every table, card and export.
          </p>
          <div className="card pad0">
            <table className="t">
              <tbody>
                <tr>
                  <th>What</th>
                  <th>Write</th>
                  <th>Not</th>
                </tr>
                <tr>
                  <td>Rupee amounts</td>
                  <td>
                    <b>INR 500 Cr</b>
                  </td>
                  <td>Rs 500 Cr, ₹500 crore</td>
                </tr>
                <tr>
                  <td>Dollar amounts</td>
                  <td>
                    <b>USD 2 Bn</b>
                  </td>
                  <td>$2B</td>
                </tr>
                <tr>
                  <td>Multiples</td>
                  <td>
                    <b>3.5x</b>
                  </td>
                  <td>3.5 X</td>
                </tr>
                <tr>
                  <td>Negatives</td>
                  <td>
                    <b>(5%)</b>
                  </td>
                  <td>-5%</td>
                </tr>
                <tr>
                  <td>Periods</td>
                  <td>
                    <b>Q2 FY26, FY26E</b>
                  </td>
                  <td>Q2 2025-26</td>
                </tr>
                <tr>
                  <td>Dates on screen</td>
                  <td>
                    <b>20-Oct-2026</b>
                  </td>
                  <td>20/10/26</td>
                </tr>
                <tr>
                  <td>File names</td>
                  <td>
                    <b>Entity_Document_Audience_YYYY-MM-DD_vN</b>
                  </td>
                  <td>final_v2_new.xlsx</td>
                </tr>
                <tr>
                  <td>Footer of every screen and export</td>
                  <td>
                    <b>Strictly Confidential. Not for Distribution.</b>
                  </td>
                  <td> </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
        <section>
          <h2>5. Page furniture</h2>
          <p className="lead">
            White header with the logo, navigation in slate, the active item in navy with an orange
            underline. Each page opens with the short orange rule, the title, and one line that says
            what the page is for.
          </p>
          <div className="ex" style={css("padding:0;display:block")}>
            <div className="hdr" style={css("position:static")}>
              <img className="logo" src="/samara_logo.png" alt="" />
              <nav>
                <a>Home</a>
                <a className="on">Investors</a>
                <a>Tasks</a>
                <a>Campaigns</a>
              </nav>
              <span className="sp"></span>
              <div className="who">
                <span className="rolechip super">Super Admin</span>Sumeet Narang
                <div className="avatar">SN</div>
              </div>
            </div>
            <div style={css("padding:20px 22px")}>
              <div className="pagehead" style={css("margin:0")}>
                <div>
                  <h1>Investors</h1>
                  <p>
                    The two working masters, side by side, with access decided per row and per
                    column.
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div className="ex">
            <div className="tabs">
              <a className="on">India (SCIBD)</a>
              <a>International (SCGBD)</a>
              <a>History</a>
            </div>
            <div className="cap">
              Tabs: text only, orange underline on the active one. No filled tabs.
            </div>
          </div>
        </section>
        <section>
          <h2>6. Key numbers</h2>
          <p className="lead">
            A navy rule, a bold navy number, a bold label, one line of context. No box, no fill, no
            icon. At most one orange number in a row - the one that needs the eye.
          </p>
          <div className="grid4">
            <div className="kpi">
              <div className="v">342</div>
              <div className="l">Investors and prospects</div>
              <div className="d">142 India - 200 international</div>
            </div>
            <div className="kpi">
              <div className="v">54</div>
              <div className="l">My own book</div>
              <div className="d">rows where I am RM1 or RM2</div>
            </div>
            <div className="kpi orange">
              <div className="v">60</div>
              <div className="l">No touch in 90 days</div>
              <div className="d">India book</div>
            </div>
            <div className="kpi">
              <div className="v">INR 500 Cr</div>
              <div className="l">Commitment</div>
              <div className="d">SCGTF, Q2 FY27</div>
            </div>
          </div>
        </section>
        <section>
          <h2>7. Buttons and controls</h2>
          <p className="lead">
            One primary action on a screen, in navy. Everything else is a white button with a silver
            border. There is no orange button.
          </p>
          <div className="ex">
            <button className="btn primary">Primary action</button>
            <button className="btn">Secondary</button>
            <button className="btn sm">Small</button>
            <button className="btn ghost">Quiet</button>
            <button className="btn danger">Undo this import</button>
            <button className="btn" disabled={true}>
              Not allowed
            </button>
            <div className="cap">
              Primary: navy fill, white bold. Destructive: outlined in the negative colour, never
              filled.
            </div>
          </div>
          <div className="two">
            <div className="ex" style={css("display:block")}>
              <div className="field">
                <label>Reason</label>
                <input defaultValue="Quarterly copy for the Samara vault" />
                <div className="hint">
                  Label in navy bold, hint in slate, border silver, navy on focus.
                </div>
              </div>
              <div className="field" style={css("margin:0")}>
                <label>Type</label>
                <DemoSelect>
                  <option>Y / N flag</option>
                </DemoSelect>
              </div>
            </div>
            <div className="ex">
              <button className="switch on"></button>
              <button className="switch"></button>
              <span className="chip on">Selected</span>
              <span className="chip">Not selected</span>
              <div className="cap">Switch and chips: navy when on.</div>
            </div>
          </div>
        </section>
        <section>
          <h2>8. Status and access</h2>
          <p className="lead">
            Status is a small flat label. Colour only where it carries meaning, and never colour
            alone - the word is always there.
          </p>
          <div className="ex">
            <span className="pill green">Existing investor</span>
            <span className="pill blue">Prospect</span>
            <span className="pill grey">Lapsed</span>
            <span className="pill red">Bounced</span>
            <span className="pill orange">Needs a decision</span>
            <span className="pill ink">Super Admin</span>
            <div className="cap">
              Positive and negative are outlined, not filled. Orange is an outline with ink text.
            </div>
          </div>
          <div className="ex">
            <span className="acc edit">Edit</span>
            <span className="acc view">View</span>
            <span className="acc masked">Masked</span>
            <span className="acc hidden">Hidden</span>
            <div className="cap">
              The four levels of access to a column, from most to least. The same four words are
              used on every screen and in every export.
            </div>
          </div>
          <div className="banner blue">
            <div>
              <b>Information.</b>
              {" A note the reader needs before acting."}
            </div>
          </div>
          <div className="banner gold">
            <div>
              <b>Attention.</b>
              {" Something was left out, and why."}
            </div>
          </div>
          <div className="banner red">
            <div>
              <b>Refused.</b>
              {" What was wrong, where, and what to do about it. Nothing was written."}
            </div>
          </div>
        </section>
        <section>
          <h2>9. Tables</h2>
          <p className="lead">
            One navy header row in white bold. Hairline grey rules between rows, a navy rule under
            the last row. No zebra. Text left, figures right. Negatives in brackets. Bold only for
            totals. At most one orange figure.
          </p>
          <div className="card pad0">
            <table className="t">
              <tbody>
                <tr>
                  <th>Fund</th>
                  <th>Vintage</th>
                  <th className="num">Commitment</th>
                  <th className="num">Called</th>
                  <th className="num">Multiple</th>
                  <th className="num">Change in quarter</th>
                </tr>
                <tr>
                  <td>SCGTF</td>
                  <td>2025</td>
                  <td className="num">INR 5.0 Cr</td>
                  <td className="num">INR 3.2 Cr</td>
                  <td className="num">1.34x</td>
                  <td className="num">4%</td>
                </tr>
                <tr>
                  <td>Fund 3B</td>
                  <td>2021</td>
                  <td className="num">INR 2.5 Cr</td>
                  <td className="num">INR 2.5 Cr</td>
                  <td className="num">
                    <b style={css("color:var(--orange)")}>2.10x</b>
                  </td>
                  <td className="num">(5%)</td>
                </tr>
                <tr className="total">
                  <td>Total</td>
                  <td></td>
                  <td className="num">INR 7.5 Cr</td>
                  <td className="num">INR 5.7 Cr</td>
                  <td className="num">1.46x</td>
                  <td className="num">1%</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="lead" style={css("margin-top:12px")}>
            <b>The working grid is the one deliberate departure.</b>
            {
              " The investor grid is a working sheet, not a table on a slide, so it keeps faint vertical rules between columns, a frozen left block and a filter button on every header. A restricted or personal column is shown with a navy-tint cell and a small tag in its header."
            }
          </p>
          <div className="card pad0" style={css("overflow:auto")}>
            <table className="xl" style={css("width:100%")}>
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Name</th>
                  <th>
                    {"Nov 26 follow-up "}
                    <span className="ctag">only me</span>
                  </th>
                  <th>Location</th>
                  <th>
                    {"Emerging Leaders Fund "}
                    <span className="ctag">restricted</span>
                  </th>
                  <th style={css("text-align:right")}>Commitment (INR Cr)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Lotus Edge Foods</td>
                  <td>
                    <b>Ishita Lal</b>
                  </td>
                  <td className="tint">Y</td>
                  <td>Surat</td>
                  <td className="tint">Y</td>
                  <td style={css("text-align:right")}>25.0</td>
                </tr>
                <tr>
                  <td>Vasudha Family Trust</td>
                  <td>
                    <b>Nandini Rao</b>
                  </td>
                  <td className="tint"></td>
                  <td>Mumbai</td>
                  <td className="tint"></td>
                  <td style={css("text-align:right")}>7.5</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
        <section>
          <h2>10. Charts</h2>
          <p className="lead">
            Flat bars in the chart sequence: navy, steel, sky, silver. No gradients, no shadows, no
            3D. Value labels in ink at the end of the bar.
          </p>
          <div className="card" style={css("max-width:560px")}>
            <div
              style={css(
                "display:grid;grid-template-columns:110px 1fr 50px;gap:8px 10px;align-items:center;font-size:12.5px",
              )}
            >
              <span>Direct</span>
              <div style={css("background:var(--mist);height:8px")}>
                <div style={css("background:var(--navy);height:8px;width:100%")}></div>
              </div>
              <span style={css("text-align:right")}>16</span>
              <span>Distributor</span>
              <div style={css("background:var(--mist);height:8px")}>
                <div style={css("background:var(--steel);height:8px;width:62%")}></div>
              </div>
              <span style={css("text-align:right")}>10</span>
              <span>Referral</span>
              <div style={css("background:var(--mist);height:8px")}>
                <div style={css("background:var(--sky);height:8px;width:50%")}></div>
              </div>
              <span style={css("text-align:right")}>8</span>
              <span>Conference</span>
              <div style={css("background:var(--mist);height:8px")}>
                <div style={css("background:var(--silver);height:8px;width:31%")}></div>
              </div>
              <span style={css("text-align:right")}>5</span>
            </div>
          </div>
        </section>
        <section>
          <h2>11. Do and do not</h2>
          <div className="two">
            <div className="card">
              <h3>Do</h3>
              <ul className="rule">
                <li>Keep the screen white, with navy text and grey rules.</li>
                <li>Use orange for one thing a screen: the number or the state that matters.</li>
                <li>Write in sentence case, in plain words, with the action on the button.</li>
                <li>Put the footer line on every screen, export and document.</li>
                <li>Use line icons in the text colour, or no icon.</li>
              </ul>
            </div>
            <div className="card">
              <h3>Do not</h3>
              <ul className="rule">
                <li>No gradients, shadows, rounded cards or coloured header bands.</li>
                <li>No orange buttons, orange body text or white text on orange.</li>
                <li>No second typeface, no capitals for emphasis, no centred paragraphs.</li>
                <li>No emoji or coloured pictograms.</li>
                <li>No red or green without the word that says what it means.</li>
              </ul>
            </div>
          </div>
        </section>
      </div>
      <div className="foot">
        <span>Strictly Confidential. Not for Distribution.</span>
        <span className="sp"></span>
        <span>Samara Capital Group - Client Solutions Group - design file v1</span>
      </div>
    </div>
  );
}
