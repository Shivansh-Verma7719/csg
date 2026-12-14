/* Samara Client Solutions - prototype core: state, access model, grid, router */
const S = window.SAMARA;
const PAGES = {};
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const nowStamp = () => { const d = new Date(); return S.fmt(S.TODAY) + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
const uname = id => (S.USERS[id] || {}).name || id || '';
const money = n => n ? ('INR ' + (+n).toFixed(1) + ' Cr') : '-';
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : '';
const otherSuper = () => Object.values(S.USERS).filter(u => u.role === 'SUPER' && u.id !== me().id).map(u => u.name).join(', ');
// line icons in place of emoji, so every glyph takes the text colour
const SV = p => `<svg class="ico" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const ICON = {
  128274: SV('<rect x="3" y="7" width="10" height="7" rx="1"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2"/>'),
  127908: SV('<rect x="6" y="1.5" width="4" height="8" rx="2"/><path d="M3.5 7.5a4.5 4.5 0 0 0 9 0M8 12v2.5M5.5 14.5h5"/>'),
  128269: SV('<circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5L14 14"/>'),
  9993: SV('<rect x="1.5" y="3.5" width="13" height="9" rx="1"/><path d="M2 4.5l6 4.5 6-4.5"/>'),
  128241: SV('<rect x="4.5" y="1.5" width="7" height="13" rx="1.2"/><path d="M7 12.5h2"/>'),
  128196: SV('<path d="M4 1.5h5l3 3v10H4zM9 1.5v3h3"/>'),
  128276: SV('<path d="M4 11V7a4 4 0 0 1 8 0v4l1 1.5H3zM6.5 14.5h3"/>'),
  128100: SV('<circle cx="8" cy="5" r="2.5"/><path d="M3 14a5 5 0 0 1 10 0"/>'),
  128222: SV('<path d="M4 2h2l1 3-1.5 1a7 7 0 0 0 4.5 4.5l1-1.5 3 1v2a1 1 0 0 1-1 1A11 11 0 0 1 3 3a1 1 0 0 1 1-1z"/>')
};
const ico = h => h.replace(/&#(128274|127908|128269|9993|128241|128196|128276|128100|128222);/g, (m, c) => ICON[c]);

// ---------------- persistence (edits survive a reload in this browser) ----------------
const KEY = 'samara_proto_v2';
function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ds: Object.fromEntries(Object.entries(S.DATASETS).map(([k, d]) => [k, { rows: d.rows, cols: d.cols }])), TASKS: S.TASKS, INTERACTIONS: S.INTERACTIONS, AUDIT: S.AUDIT, CAMPAIGNS: S.CAMPAIGNS, DOCUMENTS: S.DOCUMENTS, VIEWS: S.VIEWS, PORTAL_Q: S.PORTAL.queries, USERS: S.USERS, UPLOAD: S.UPLOAD, SETTINGS: S.SETTINGS, IMPORTS: S.IMPORTS }));
  } catch (e) { }
}
(function restore() {
  try {
    const j = JSON.parse(localStorage.getItem(KEY) || 'null'); if (!j) return;
    Object.entries(j.ds).forEach(([k, d]) => { S.DATASETS[k].rows = d.rows; S.DATASETS[k].cols = d.cols; });
    S.TASKS = j.TASKS; S.INTERACTIONS = j.INTERACTIONS; S.AUDIT = j.AUDIT; S.CAMPAIGNS = j.CAMPAIGNS; S.DOCUMENTS = j.DOCUMENTS; S.VIEWS = j.VIEWS; S.PORTAL.queries = j.PORTAL_Q; if (j.USERS) S.USERS = j.USERS; if (j.UPLOAD) S.UPLOAD = j.UPLOAD; if (j.SETTINGS) S.SETTINGS = j.SETTINGS; if (j.IMPORTS) S.IMPORTS = j.IMPORTS;
  } catch (e) { }
})();
function resetDemo() { localStorage.removeItem(KEY); sessionStorage.removeItem('samara_user'); location.hash = '#login'; location.reload(); }

// ---------------- session / state ----------------
const state = { user: null, ds: 'domestic', filters: {}, sort: null, q: '', sel: new Set(), view: null, pop: null, edit: null, tab: {}, portal: 'login', otp: '', rec: false, special: null, book: false };
function setUser(id) { state.user = S.USERS[id]; sessionStorage.setItem('samara_user', id); state.sel = new Set(); state.filters = {}; state.sort = null; state.q = ''; state.view = null; state.special = null; state.book = false; }
(function () { const u = sessionStorage.getItem('samara_user'); if (u && S.USERS[u]) state.user = S.USERS[u]; })();
const me = () => state.user;
const role = () => (state.user || {}).role;

// ---------------- audit ----------------
function logAudit(action, target, detail, oldv, newv) {
  S.AUDIT.unshift({ ts: nowStamp(), user: me().id, action, target, detail: detail || '', old: oldv == null ? '' : String(oldv), new: newv == null ? '' : String(newv), ip: role() === 'INVESTOR' ? 'Mobile app' : 'This browser' });
  persist();
}

// ---------------- access model ----------------
// level for a column for the current user: edit | view | masked | hidden
function colLevel(col, u) {
  u = u || me(); if (!u) return 'hidden';
  if (col.owner) { // personal working column: the owner edits, Super Admins can see, the owner's team only if shared
    if (u.id === col.owner) return 'edit'; if (u.role === 'SUPER') return 'view';
    const o = S.USERS[col.owner] || {};
    if (col.scope === 'team' && ['RH', 'RM'].includes(u.role) && (u.id === o.reportsTo || u.reportsTo === o.id || u.region === o.region)) return 'view';
    return 'hidden';
  }
  if (col.grants && col.grants[u.id]) return col.grants[u.id];
  return col.access[u.role] || 'hidden';
}
function visibleCols(ds, u) { // a personal column sits right after the frozen columns, where its owner works
  const v = S.DATASETS[ds].cols.filter(c => colLevel(c, u) !== 'hidden'), own = v.filter(c => c.owner), rest = v.filter(c => !c.owner); let at = 0; rest.forEach((c, i) => { if (c.sticky) at = i + 1; });
  return rest.slice(0, at).concat(own, rest.slice(at));
}
function scopeRows(ds, u) {
  u = u || me(); const rows = S.DATASETS[ds].rows;
  if (state.book && u.role === 'SUPER') return rows.filter(r => r.rm1 === u.id || r.rm2 === u.id);
  if (u.role === 'SUPER' || u.role === 'ADMIN') return rows;
  if (u.role === 'RH') return rows.filter(r => r.region === u.region || S.USERS[r.rm1] && S.USERS[r.rm1].reportsTo === u.id);
  if (u.role === 'RM') return rows.filter(r => r.rm1 === u.id || r.rm2 === u.id);
  return [];
}
function scopeText(ds) {
  const u = me(); const n = scopeRows(ds).length, t = S.DATASETS[ds].rows.length;
  if (state.book) return `My book - <span class="n">${n}</span> of ${t} rows where Samara RM1 or RM2 = ${u.name}. <a onclick="A.toggleBook()">Back to full book</a>`;
  if (u.role === 'SUPER') return `Super Admin - all <span class="n">${t}</span> rows, all columns, including restricted ones and the personal columns of the team. <a onclick="A.toggleBook()">Show only my book</a>`;
  if (u.role === 'ADMIN') return `System Admin - all <span class="n">${t}</span> rows for structure and support, but names, emails, mobiles and notes are <b>masked</b>. Unmasking needs a Super Admin approval and is logged.`;
  if (u.role === 'RH') return `Regional Head (${u.region}) - <span class="n">${n}</span> of ${t} rows: investors in your region and those covered by your RMs. Restricted columns are not shown.`;
  if (u.role === 'RM') return `Your book - <span class="n">${n}</span> of ${t} rows where you are Samara RM1 or RM2. Other rows and restricted columns do not exist for you.`;
  return '';
}
const canExport = () => role() === 'SUPER';
const cellText = (row, col) => {
  const v = row[col.key]; if (v == null || v === '') return '';
  if (col.type === 'user') return uname(v);
  return String(v);
};

// ---------------- UI helpers ----------------
let toastT;
function toast(html, ms) { html = ico(html); let t = $('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); } t.innerHTML = html; clearTimeout(toastT); toastT = setTimeout(() => t.remove(), ms || 3600); }
function modal(html, opts) {
  closeModal(); const o = document.createElement('div'); o.className = 'ovl'; o.id = 'modal';
  o.innerHTML = ico(`<div class="modal ${opts && opts.wide ? 'wide' : ''}">${html}</div>`);
  o.addEventListener('click', e => { if (e.target === o) closeModal(); }); document.body.appendChild(o);
}
function closeModal() { const m = $('#modal'); if (m) m.remove(); }
function mh(title, sub) { return `<div class="mh"><div><h2>${title}</h2>${sub ? `<div class="small muted">${sub}</div>` : ''}</div><button class="x" onclick="closeModal()">&times;</button></div>`; }
function closePop() { state.pop = null; const p = $('#pop'); if (p) p.remove(); }
document.addEventListener('click', e => { if (state.pop && !e.target.closest('#pop') && !e.target.closest('.h')) closePop(); });

// ---------------- shell ----------------
const NAV = {
  SUPER: [['#home', 'Home'], ['#investors', 'Investors'], ['#tasks', 'Tasks'], ['#campaigns', 'Campaigns'], ['#documents', 'Documents'], ['#data', 'Import and export'], ['#access', 'Access'], ['#audit', 'Audit log'], ['#mis', 'MIS']],
  ADMIN: [['#home', 'Console'], ['#users', 'Users'], ['#access', 'Access (read-only)'], ['#data', 'Import'], ['#audit', 'Audit log'], ['#investors', 'Investors (masked)'], ['#mis', 'System MIS']],
  RH: [['#home', 'Home'], ['#investors', 'Investors'], ['#tasks', 'Tasks'], ['#campaigns', 'Campaigns'], ['#documents', 'Documents'], ['#data', 'Import'], ['#mis', 'Team MIS']],
  RM: [['#home', 'My book'], ['#investors', 'Investors'], ['#tasks', 'Tasks'], ['#campaigns', 'Campaigns'], ['#documents', 'Documents'], ['#data', 'Import'], ['#mobile', 'On the phone']],
  INVESTOR: []
};
const navFor = u => NAV[u.role].filter(([h]) => h !== '#data' || u.role === 'SUPER' || S.UPLOAD[u.role].on);
function protoStrip() {
  const opts = Object.values(S.USERS).map(u => `<option value="${u.id}" ${me() && me().id === u.id ? 'selected' : ''}>${u.name} - ${S.ROLE_NAME[u.role]}</option>`).join('');
  return `<div class="proto"><span class="tag">Prototype</span><span>Dummy data - every name, number and email is invented. Your edits are kept in this browser only.</span><span class="sp"></span>
  ${me() ? `<span>Switch persona</span><select onchange="A.switchUser(this.value)">${opts}</select>` : ''}<a onclick="resetDemo()">Reset demo</a></div>`;
}
function header(active) {
  const u = me(); const nav = navFor(u).map(([h, l]) => `<a href="${h}" class="${active === h ? 'on' : ''}">${l}</a>`).join('');
  return `<header class="hdr"><a href="#home"><img class="logo" src="samara_logo.png" alt="Samara Capital"></a><nav>${nav}</nav><span class="sp"></span>
  <div class="who"><span class="rolechip ${u.role === 'SUPER' ? 'super' : ''}">${S.ROLE_NAME[u.role]}</span><span>${u.name}</span><div class="avatar ${u.role === 'SUPER' ? '' : 'ink'}">${u.initials}</div><a href="#login" onclick="sessionStorage.removeItem('samara_user')">Sign out</a></div></header>`;
}
const FOOT = `<div class="foot"><span>Strictly Confidential. Not for Distribution.</span><span class="sp"></span><span>Samara Capital Group - Client Solutions Group - prototype on invented data</span></div>`;
function page(active, body, full) { return protoStrip() + header(active) + `<main class="${full ? 'full' : ''}">${body}</main>` + FOOT; }

// ---------------- actions ----------------
const A = window.A = {
  switchUser(id) { setUser(id); location.hash = S.USERS[id].role === 'INVESTOR' ? '#portal' : '#home'; render(); },
  login(id) { setUser(id); logAudit('Login', 'System', S.USERS[id].role === 'INVESTOR' ? 'Mobile + OTP' : 'Microsoft 365 sign-in, MFA passed'); location.hash = S.USERS[id].role === 'INVESTOR' ? '#portal' : '#home'; },
  pickPersona(id) { state.persona = id; render(); },
  toggleBook() { state.book = !state.book; state.sel = new Set(); render(); },
  setDs(ds) { state.ds = ds; state.filters = {}; state.sort = null; state.sel = new Set(); state.view = null; state.special = null; render(); },
  setQ(v) { state.q = v; renderGridOnly(); },
  setView(id) {
    state.view = id || null; state.filters = {}; state.special = null;
    const v = S.VIEWS.find(x => x.id === id); if (v) { if (v.ds !== state.ds) state.ds = v.ds; state.filters = Object.fromEntries(Object.entries(v.filters).map(([k, a]) => [k, new Set(a)])); state.special = v.special || null; }
    state.sel = new Set(); render();
  },
  saveView() {
    const name = prompt('Name this view (it is saved for you; a Super Admin can share it with a role):', 'My view'); if (!name) return;
    const id = 'v' + Date.now(); S.VIEWS.push({ id, ds: state.ds, name, filters: Object.fromEntries(Object.entries(state.filters).map(([k, s]) => [k, [...s]])), owner: me().id, special: state.special }); state.view = id; logAudit('Saved view', S.DATASETS[state.ds].short, name); render(); toast(`View <b>${esc(name)}</b> saved`);
  },
  // header popover
  hdrMenu(ev, key) {
    ev.stopPropagation(); if (state.pop === key) return closePop(); closePop(); state.pop = key;
    const col = S.DATASETS[state.ds].cols.find(c => c.key === key); const th = ev.currentTarget.closest('th'); const r = th.getBoundingClientRect();
    const vals = [...new Set(baseRows().map(x => cellText(x, col)))].sort((a, b) => (a === '' ? 1 : b === '' ? -1 : a.localeCompare(b, undefined, { numeric: true })));
    const cur = state.filters[key];
    const p = document.createElement('div'); p.className = 'pop'; p.id = 'pop'; p.style.left = Math.min(r.left, window.innerWidth - 280) + 'px'; p.style.top = (r.bottom + 2) + 'px';
    p.innerHTML = `<div class="it" onclick="A.sort('${key}','asc')">&#8593; Sort A to Z</div><div class="it" onclick="A.sort('${key}','desc')">&#8595; Sort Z to A</div>
    ${col.note ? `<div class="sep"></div><div class="it small muted" style="white-space:normal">${esc(col.note)}</div>` : ''}
    ${col.owner === me().id ? `<div class="sep"></div><div class="it" onclick="closePop();A.followUp('${key}')">&#9993; Send follow-up to rows marked Y</div><div class="it" onclick="closePop();A.shareCol('${key}')">${col.scope === 'team' ? 'Make it private to me again' : 'Share with my team (view only)'}</div><div class="it" onclick="closePop();A.removeCol('${key}')">Remove column</div>` : ''}
    ${role() === 'SUPER' && !col.owner ? `<div class="sep"></div><div class="it" onclick="closePop();A.colAccess('${key}')">&#128274; Column access...</div>${col.key.startsWith('c_') ? `<div class="it" onclick="closePop();A.removeCol('${key}')">Remove column</div>` : ''}` : ''}
    <div class="sep"></div><div class="it" onclick="A.clearFilter('${key}')" style="${cur ? '' : 'color:var(--silver)'}">Clear filter from "${esc(col.label)}"</div>
    <div class="fs"><input placeholder="Search" oninput="A.popSearch(this.value)"></div>
    <div class="fl" id="fl"><label><input type="checkbox" ${!cur ? 'checked' : ''} onchange="A.popAll(this.checked)"> (Select All)</label>
    ${vals.map(v => `<label data-v="${esc(v)}"><input type="checkbox" value="${esc(v)}" ${!cur || cur.has(v) ? 'checked' : ''}> ${v === '' ? '(Blanks)' : esc(v)}</label>`).join('')}</div>
    <div class="ft"><button class="btn sm" onclick="closePop()">Cancel</button><button class="btn sm primary" onclick="A.popOk('${key}')">OK</button></div>`;
    p.innerHTML = ico(p.innerHTML); document.body.appendChild(p);
  },
  popSearch(q) { q = q.toLowerCase(); $('#fl').querySelectorAll('label[data-v]').forEach(l => l.style.display = l.dataset.v.toLowerCase().includes(q) ? '' : 'none'); },
  popAll(on) { $('#fl').querySelectorAll('label[data-v] input').forEach(i => i.checked = on); },
  popOk(key) { const all = [...$('#fl').querySelectorAll('label[data-v] input')]; const on = all.filter(i => i.checked).map(i => i.value); if (on.length === all.length) delete state.filters[key]; else state.filters[key] = new Set(on); state.view = null; closePop(); render(); },
  sort(key, dir) { state.sort = { key, dir }; closePop(); render(); },
  clearFilter(key) { delete state.filters[key]; closePop(); render(); },
  clearAll() { state.filters = {}; state.special = null; state.view = null; state.q = ''; render(); },
  // selection
  selRow(id, on) { on ? state.sel.add(id) : state.sel.delete(id); render(); },
  selAll(on) { state.sel = new Set(on ? gridRows().map(r => r.id) : []); render(); },
  clearSel() { state.sel = new Set(); render(); },
  // inline edit
  editCell(rowId, key) {
    const col = S.DATASETS[state.ds].cols.find(c => c.key === key); if (colLevel(col) !== 'edit' || col.system) return;
    state.edit = { rowId, key }; render();
    const el = $('#cellEdit'); if (el) { el.focus(); if (el.select) el.select(); }
  },
  commitCell(rowId, key, val) {
    const ds = S.DATASETS[state.ds]; const row = ds.rows.find(r => r.id === rowId); const col = ds.cols.find(c => c.key === key);
    const old = row[key]; state.edit = null;
    if (col.type === 'num') val = val === '' ? '' : +val;
    if (String(old) !== String(val)) {
      row[key] = val; row.lastUpdate = S.fmt(S.TODAY); row.lastUpdateDays = 0;
      logAudit('Edit cell', row.company + ' / ' + (row.name || row.first + ' ' + row.last), col.label, cellText({ [key]: old }, col), cellText(row, col));
      toast(`Saved <b>${esc(col.label)}</b> - logged in the audit trail with the old and new value.`);
    }
    render();
  },
  cancelEdit() { state.edit = null; render(); },
  // bulk
  bulkSet() {
    const cols = visibleCols(state.ds).filter(c => colLevel(c) === 'edit' && !c.system);
    modal(mh('Set a value on selected rows', `${state.sel.size} rows selected - this is the "add a column, put Y against the ones I want" step`) + `<div class="mb">
    <div class="field"><label>Column</label><select id="bcol" onchange="A.bulkOpts()">${cols.map(c => `<option value="${c.key}">${esc(c.label)}</option>`).join('')}</select></div>
    <div class="field"><label>Value</label><div id="bval"></div></div></div>
    <div class="mf"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="A.bulkApply()">Apply to ${state.sel.size} rows</button></div>`);
    A.bulkOpts();
  },
  bulkOpts() { const col = S.DATASETS[state.ds].cols.find(c => c.key === $('#bcol').value); const opts = col.type === 'yn' ? ['Y', 'YY', 'N', ''] : col.type === 'select' ? col.options : col.type === 'user' ? Object.values(S.USERS).filter(u => ['SUPER', 'RM', 'RH'].includes(u.role)).map(u => u.id) : null; $('#bval').innerHTML = opts ? `<select id="bv">${opts.map(o => `<option value="${o}">${o === '' ? '(blank)' : col.type === 'user' ? uname(o) : o}</option>`).join('')}</select>` : `<input id="bv" placeholder="Value">`; },
  bulkApply() {
    const key = $('#bcol').value, val = $('#bv').value; const ds = S.DATASETS[state.ds]; const col = ds.cols.find(c => c.key === key);
    ds.rows.filter(r => state.sel.has(r.id)).forEach(r => { r[key] = col.type === 'num' ? +val : val; r.lastUpdate = S.fmt(S.TODAY); r.lastUpdateDays = 0; });
    logAudit('Bulk edit', ds.short, `${col.label} = ${cellText({ [key]: val }, col) || '(blank)'} on ${state.sel.size} selected rows${state.view ? ' (view: ' + S.VIEWS.find(v => v.id === state.view).name + ')' : ''}`);
    closeModal(); toast(`<b>${esc(col.label)}</b> set on ${state.sel.size} rows. One audit line records the batch.`); state.sel = new Set(); render();
  },
  emailSel(campaignId) {
    const ds = S.DATASETS[state.ds]; let rows = ds.rows.filter(r => state.sel.has(r.id));
    const camp = campaignId ? S.CAMPAIGNS.find(c => c.id === campaignId) : null;
    if (camp) { const d = S.DATASETS[camp.ds]; rows = camp.col ? d.rows.filter(r => r[camp.col] && r[camp.col] !== 'N') : d.rows.filter(r => (r.products || '').includes('SCGTF')); }
    const t = S.TEMPLATES[camp && camp.watermark ? 2 : camp && camp.id === 'C2' ? 1 : 0];
    const first = rows[0] || {}; const merge = s => s.replace(/{{first_name}}/g, (first.name || first.first || 'Investor').split(' ')[0]).replace(/{{sender_name}}/g, me().name).replace(/{{city}}/g, camp && camp.id === 'C1' ? 'Hong Kong' : 'Mumbai').replace(/{{dates}}/g, '11-13 November').replace(/{{event_name}}/g, 'Samara Annual Investor Meet 2027').replace(/{{event_date}}/g, '16 January 2027').replace(/{{fund}}/g, 'SCGTF').replace(/{{quarter}}/g, 'Q2 FY27').replace(/{{company}}/g, first.company || '');
    modal(mh('Send from the system', `${rows.length} recipients, each in BCC, each mail merged and logged against the investor`) + `<div class="mb">
    <div class="frow"><div class="field"><label>From</label><input value="${me().name} &lt;${me().email}&gt;" readonly></div><div class="field"><label>Template</label><select onchange="A.emailTpl(this.value)">${S.TEMPLATES.map(x => `<option value="${x.id}" ${x.id === t.id ? 'selected' : ''}>${x.name}</option>`).join('')}</select></div></div>
    <div class="field"><label>BCC (${rows.length})</label><div class="chips" style="max-height:72px;overflow:auto">${rows.slice(0, 40).map(r => `<span class="chip">${esc(r.name || r.first + ' ' + r.last)} - ${esc(r.company)}</span>`).join('')}${rows.length > 40 ? `<span class="chip">+${rows.length - 40} more</span>` : ''}</div><div class="hint">Bounced addresses are skipped automatically and flagged in the grid as POTENTIAL = Bounced.</div></div>
    <div class="field"><label>Subject</label><input id="esub" value="${esc(merge(t.subject))}"></div>
    <div class="field"><label>Body (preview for ${esc(first.name || first.first || '')})</label><textarea id="ebody" style="min-height:150px">${esc(merge(t.body))}</textarea><div class="hint">Merge fields: {{first_name}} {{company}} {{sender_name}} - rendered per recipient.</div></div>
    <div class="chk"><input type="checkbox" id="ewm" ${camp && camp.watermark ? 'checked' : ''}> Attach PDF with a per-recipient watermark ("Prepared for &lt;company&gt;. Strictly Confidential. Not for Distribution.") and track opens</div>
    <div class="chk"><input type="checkbox" checked> Log one "Email sent" entry on every investor's timeline</div>
    <div class="chk"><input type="checkbox" checked> Send a test copy to me first</div></div>
    <div class="mf"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="A.emailSend(${rows.length}, '${camp ? camp.id : ''}')">Send to ${rows.length}</button></div>`, { wide: true });
  },
  emailTpl(id) { const t = S.TEMPLATES.find(x => x.id === id); $('#esub').value = t.subject; $('#ebody').value = t.body; },
  emailSend(n, cid) {
    const camp = S.CAMPAIGNS.find(c => c.id === cid); const sub = $('#esub').value;
    if (camp) { camp.email.sent += n; camp.email.opened += Math.round(n * 0.6); camp.email.replied += Math.round(n * 0.2); camp.status = 'Live'; }
    const ds = S.DATASETS[state.ds]; ds.rows.filter(r => state.sel.has(r.id)).forEach(r => { (S.INTERACTIONS[r.id] = S.INTERACTIONS[r.id] || []).unshift({ date: S.fmt(S.TODAY), by: me().id, type: 'Email', text: 'Sent: ' + sub, system: true }); });
    logAudit('Email sent', camp ? 'Campaign: ' + camp.name : ds.short, `${n} recipients, BCC${$('#ewm').checked ? ', watermarked PDF per recipient' : ''}. Subject: ${sub}`);
    closeModal(); state.sel = new Set(); toast(`Queued to <b>${n}</b> recipients. Opens, replies and bounces will show on the campaign page.`); render();
  },
  taskSel() {
    const rows = S.DATASETS[state.ds].rows.filter(r => state.sel.has(r.id));
    A.newTask(rows.map(r => r.id));
  },
  // add / remove column
  addCol() {
    const roles = ['RH', 'RM', 'ADMIN']; const sup = role() === 'SUPER'; state.colFor = sup ? 'roles' : 'me';
    const nMine = scopeRows(state.ds).length, nAll = S.DATASETS[state.ds].rows.length;
    modal(mh('Add a column', sup ? 'A working column of your own, or a column for the roles you tick. Nobody else can see that it exists.' : 'A working column of your own. It is not a change to the master.') + `<div class="mb">
    <div class="field"><label>Who is this column for</label><div class="radio" id="cfor"><label class="${sup ? '' : 'on'}" onclick="A.radio(this,'me');A.colFor('me')">Only me</label><label onclick="A.radio(this,'team');A.colFor('team')">Me and my team (they can view)</label>${sup ? `<label class="on" onclick="A.radio(this,'roles');A.colFor('roles')">The roles I choose below</label>` : ''}</div>
    <div class="hint" id="cforhint">${sup ? '' : `The column shows only for you, on the ${nMine} rows of your book out of ${nAll}. For everyone else the header does not exist. Super Admins can see it.`}</div></div>
    <div class="frow"><div class="field"><label>Column name</label><input id="cname" placeholder="${sup ? 'e.g. Emerging Leaders Fund, Dubai trip Feb 27' : 'e.g. Nov 26 follow-up'}"></div>
    <div class="field"><label>Type</label><select id="ctype"><option value="yn">Y / N flag</option><option value="select">Dropdown (H, M, L)</option><option value="text">Free text</option><option value="date">Date</option><option value="num">Number</option></select></div></div>
    <div id="crolebox" style="${sup ? '' : 'display:none'}"><div class="field"><label>Who can see it</label>
    <table class="t"><tr><th>Role</th><th>Access</th></tr>
    <tr><td>Super Admins</td><td><span class="acc edit">Edit</span></td></tr>
    ${roles.map(r => `<tr><td>${S.ROLE_NAME[r]}</td><td><div class="radio" id="acc_${r}"><label class="on" onclick="A.radio(this,'hidden')">Hidden</label><label onclick="A.radio(this,'view')">View</label><label onclick="A.radio(this,'edit')">Edit</label></div></td></tr>`).join('')}</table></div>
    <div class="chk"><input type="checkbox" id="cconf" ${sup ? 'checked' : ''}> Restricted - mark with a lock, keep out of every export except a Super Admin's, and record each unlock</div>
    <div class="chk"><input type="checkbox" id="ccamp"> This is a trip / event column (Y = on the list) - creates a campaign so the list can be emailed from the system</div></div></div>
    <div class="mf"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="A.addColOk()">Add column</button></div>`);
  },
  radio(el, v) { [...el.parentElement.children].forEach(c => c.classList.remove('on')); el.classList.add('on'); el.parentElement.dataset.v = v; },
  colFor(v) {
    state.colFor = v; $('#crolebox').style.display = v === 'roles' ? '' : 'none';
    const n = scopeRows(state.ds).length, t = S.DATASETS[state.ds].rows.length;
    $('#cforhint').textContent = v === 'me' ? `The column shows only for you${role() === 'SUPER' ? ' and the other Super Admin' : ', on the ' + n + ' rows of your book out of ' + t + '. For everyone else the header does not exist. Super Admins can see it'}.` : v === 'team' ? 'You fill it in; your regional head and the RMs of your region can read it on the rows they share with you.' : '';
  },
  shareCol(key) { const col = S.DATASETS[state.ds].cols.find(c => c.key === key); const old = col.scope; col.scope = old === 'team' ? 'me' : 'team'; logAudit('Access change', 'Personal column: ' + col.label, 'Visible to', old === 'team' ? 'my team' : 'only me', col.scope === 'team' ? 'my team' : 'only me'); render(); toast(`<b>${esc(col.label)}</b> is now ${col.scope === 'team' ? 'readable by your team' : 'private to you'}.`); },
  addColOk() {
    const name = $('#cname').value.trim(); if (!name) return toast('Give the column a name');
    const type = $('#ctype').value;
    if (state.colFor !== 'roles') {
      const ds = S.DATASETS[state.ds]; const col = { key: 'p_' + Date.now(), label: name, w: 150, type, options: type === 'select' ? ['H', 'M', 'L', ''] : undefined, owner: me().id, scope: state.colFor, created: S.fmt(S.TODAY), access: { SUPER: 'view', RH: 'hidden', RM: 'hidden', ADMIN: 'hidden' }, note: 'Personal working column of ' + me().name + ', added on ' + S.fmt(S.TODAY) };
      const at = ds.cols.findIndex(c => c.key === 'email'); ds.cols.splice(at < 0 ? ds.cols.length : at, 0, col); ds.rows.forEach(r => r[col.key] = '');
      logAudit('Add column', ds.short, `Personal column "${name}" (${type}). Visible to: ${state.colFor === 'team' ? 'my team' : 'only me'}`);
      closeModal(); render(); const g = $('.gridscroll'); if (g) g.scrollLeft = g.scrollWidth;
      return toast(`Column <b>${esc(name)}</b> added for you. Tick the rows, set Y on them, then use the column header to send the follow-up.`, 6000);
    }
    const acc = { SUPER: 'edit' }; ['RH', 'RM', 'ADMIN'].forEach(r => acc[r] = $('#acc_' + r).dataset.v || 'hidden');
    const col = { key: 'c_' + Date.now(), label: name, w: 140, type, options: type === 'select' ? ['H', 'M', 'L', ''] : undefined, access: acc, confidential: $('#cconf').checked, note: 'Added by ' + me().name + ' on ' + S.fmt(S.TODAY) };
    if ($('#ccamp').checked) { col.campaign = name; S.CAMPAIGNS.unshift({ id: 'C' + Date.now(), name, ds: state.ds, col: col.key, owner: me().id, criteria: 'Rows where ' + name + ' = Y', window: 'TBD', status: 'Draft list', email: { subject: '', sent: 0, opened: 0, replied: 0, bounced: 0, rsvp: 0 } }); }
    const ds = S.DATASETS[state.ds]; const at = ds.cols.findIndex(c => c.key === 'email'); ds.cols.splice(at < 0 ? ds.cols.length : at, 0, col); ds.rows.forEach(r => r[col.key] = '');
    logAudit('Add column', ds.short, `Added column "${name}" (${type})${col.confidential ? ', confidential' : ''}. Access: RH ${acc.RH}, RM ${acc.RM}, Admin ${acc.ADMIN}`);
    closeModal(); render(); toast(`Column <b>${esc(name)}</b> added. ${Object.values(acc).filter(v => v === 'hidden').length === 3 ? 'Only the Super Admins can see it until it is opened up under Access.' : 'Roles you ticked can see it now.'}`);
  },
  removeCol(key) { const ds = S.DATASETS[state.ds]; const i = ds.cols.findIndex(c => c.key === key); if (i < 0) return; const c = ds.cols[i]; if (!confirm(`Remove column "${c.label}"? Values are kept in the audit trail.`)) return; ds.cols.splice(i, 1); logAudit('Remove column', ds.short, c.label); render(); },
  colAccess(key, ds) {
    ds = ds || state.ds; const col = S.DATASETS[ds].cols.find(c => c.key === key); const lv = ['hidden', 'masked', 'view', 'edit'];
    const people = Object.values(S.USERS).filter(u => ['RH', 'RM', 'ADMIN'].includes(u.role));
    modal(mh(`Access - ${esc(col.label)}`, col.confidential ? 'Restricted column. Every change here is written to the audit log.' : 'Role defaults, then exceptions for named people.') + `<div class="mb">
    <h4 style="margin-bottom:8px">By role</h4><table class="t">${['RH', 'RM', 'ADMIN'].map(r => `<tr><td>${S.ROLE_NAME[r]}</td><td><span class="acc ${col.access[r]}" onclick="A.cycleAcc('${ds}','${key}','${r}',null,this)">${cap(col.access[r])}</span></td></tr>`).join('')}</table>
    <h4 style="margin:14px 0 8px">Exceptions for named people</h4><table class="t">${people.map(u => `<tr><td>${u.name} <span class="muted small">- ${S.ROLE_NAME[u.role]}, ${u.region}</span></td><td><span class="acc ${(col.grants || {})[u.id] || col.access[u.role]}" onclick="A.cycleAcc('${ds}','${key}',null,'${u.id}',this)">${cap((col.grants || {})[u.id] || col.access[u.role])}${(col.grants || {})[u.id] ? ' *' : ''}</span></td></tr>`).join('')}</table>
    <div class="hint" style="margin-top:8px">Click a level to cycle Hidden - Masked - View - Edit. * = exception set for that person. Row scope still applies on top: an RM with Edit on a column edits it only on their own rows.</div></div>
    <div class="mf"><button class="btn primary" onclick="closeModal();render()">Done</button></div>`);
  },
  cycleAcc(ds, key, r, uid, el) {
    const col = S.DATASETS[ds].cols.find(c => c.key === key); const lv = ['hidden', 'masked', 'view', 'edit'];
    const cur = r ? col.access[r] : ((col.grants || {})[uid] || col.access[S.USERS[uid].role]); const nx = lv[(lv.indexOf(cur) + 1) % 4];
    if (r) col.access[r] = nx; else { col.grants = col.grants || {}; col.grants[uid] = nx; }
    el.className = 'acc ' + nx; el.textContent = cap(nx) + (uid ? ' *' : '');
    logAudit('Access change', 'Column: ' + col.label, (r ? S.ROLE_NAME[r] : uname(uid)) + ' access', cur, nx);
  },
  exportGrid() {
    if (!canExport()) { logAudit('Export blocked', S.DATASETS[state.ds].short, 'Export attempted by ' + S.ROLE_NAME[role()] + ' - not permitted. Logged.'); return toast('Export is restricted to the two Super Admins. <b>This attempt has been recorded.</b>'); }
    modal(mh('Export to Excel', `Only the two Super Admins can export. The reason and row count go to the audit log, and ${otherSuper()} is told.`) + `<div class="mb"><div class="field"><label>What</label><div>${gridRows().length} rows x ${visibleCols(state.ds).length} columns (current filter)</div></div><div class="field"><label>Reason</label><input id="exr" placeholder="e.g. board pack, auditor request"></div><div class="chk"><input type="checkbox" checked> Watermark every sheet with my name and today's date</div><div class="chk"><input type="checkbox" id="exconf"> Include restricted columns</div></div>
    <div class="mf"><button class="btn" onclick="closeModal()">Cancel</button><button class="btn primary" onclick="A.exportOk()">Export</button></div>`);
  },
  exportOk() {
    const cols = visibleCols(state.ds).filter(c => !c.confidential || $('#exconf').checked), rows = gridRows();
    const aoa = [cols.map(c => c.label)].concat(rows.map(r => cols.map(c => c.type === 'num' && r[c.key] !== '' ? +r[c.key] : cellText(r, c))));
    logAudit('Export', S.DATASETS[state.ds].short, `Excel export - ${rows.length} rows, ${cols.length} columns. Reason: ${$('#exr').value || '(none given)'}. ${otherSuper()} notified.`);
    saveBook([[S.DATASETS[state.ds].short.replace(/[()]/g, ''), aoa]], `SCG_${state.ds === 'domestic' ? 'SCIBD' : 'SCGBD'}-Export_StrictlyConfidential_${isoToday()}_v1.xlsx`);
    closeModal(); toast(`Exported to Excel. The audit log shows who, when, how many rows and why, and <b>${otherSuper()}</b> has been told.`);
  },
  openCampaignInGrid(id) { const c = S.CAMPAIGNS.find(x => x.id === id); state.ds = c.ds; state.filters = c.col ? { [c.col]: new Set(['Y', 'YY']) } : {}; state.view = null; state.special = null; location.hash = '#investors'; },
  gotoRow(ds, id) { location.hash = '#inv/' + ds + '/' + id; }
};

// ---------------- Excel out ----------------
const isoToday = () => { const d = S.TODAY; return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
function saveBook(sheets, filename) { // sheets: [[name, array of arrays], ...]
  const wb = XLSX.utils.book_new();
  sheets.forEach(([name, aoa]) => { const ws = XLSX.utils.aoa_to_sheet(aoa); ws['!cols'] = (aoa[0] || []).map((h, i) => ({ wch: Math.min(48, Math.max(10, String(h).length + 2, ...aoa.slice(1, 60).map(r => String(r[i] == null ? '' : r[i]).length + 1))) })); XLSX.utils.book_append_sheet(wb, ws, name.slice(0, 31)); });
  XLSX.writeFile(wb, filename);
}

// ---------------- grid data ----------------
function baseRows() { return scopeRows(state.ds); }
function gridRows() {
  let rows = baseRows(); const cols = S.DATASETS[state.ds].cols;
  Object.entries(state.filters).forEach(([k, set]) => { const c = cols.find(x => x.key === k); if (c) rows = rows.filter(r => set.has(cellText(r, c))); });
  if (state.special === 'stale') rows = rows.filter(r => r.lastUpdateDays > 90);
  if (state.q) { const q = state.q.toLowerCase(); rows = rows.filter(r => cols.some(c => cellText(r, c).toLowerCase().includes(q))); }
  if (state.sort) { const c = cols.find(x => x.key === state.sort.key); const d = state.sort.dir === 'asc' ? 1 : -1; rows = [...rows].sort((a, b) => { const x = a[c.key], y = b[c.key]; if (c.type === 'num') return ((+x || 0) - (+y || 0)) * d; return String(cellText(a, c)).localeCompare(String(cellText(b, c)), undefined, { numeric: true }) * d; }); }
  return rows;
}
function renderGridOnly() { const g = $('#gridhost'); if (g) g.innerHTML = ico(gridHtml()); }
function cellHtml(r, c) {
  const lvl = colLevel(c); const v = cellText(r, c);
  if (state.edit && state.edit.rowId === r.id && state.edit.key === c.key) {
    const opts = c.type === 'yn' ? ['', 'Y', 'YY', 'N'] : c.type === 'select' ? c.options : c.type === 'user' ? ['', ...Object.values(S.USERS).filter(u => ['SUPER', 'RM', 'RH'].includes(u.role)).map(u => u.id)] : null;
    if (opts) return `<select id="cellEdit" onchange="A.commitCell('${r.id}','${c.key}',this.value)" onblur="A.cancelEdit()">${opts.map(o => `<option value="${o}" ${String(r[c.key]) === String(o) ? 'selected' : ''}>${o === '' ? '(blank)' : c.type === 'user' ? uname(o) : o}</option>`).join('')}</select>`;
    return `<input id="cellEdit" value="${esc(r[c.key])}" onkeydown="if(event.key==='Enter')A.commitCell('${r.id}','${c.key}',this.value);if(event.key==='Escape')A.cancelEdit()" onblur="A.commitCell('${r.id}','${c.key}',this.value)">`;
  }
  if (lvl === 'masked') return v ? `<span class="mask">${'•'.repeat(Math.min(10, Math.max(4, v.length)))}</span>` : '';
  if (c.type === 'yn' || (c.type === 'select' && ['Y', 'YY'].includes(v))) return v ? `<span class="yn ${v === 'YY' ? 'yy' : ''}">${esc(v)}</span>` : '';
  if (c.type === 'num') return v ? (c.key === 'commitment' ? (+v).toFixed(1) : v) : '';
  if (c.link) return `<a href="#inv/${state.ds}/${r.id}">${esc(v)}</a>`;
  if (c.key === 'lastUpdate') return `<span class="${r.lastUpdateDays > 90 ? 'bad' : ''}">${esc(v)}</span>`;
  if (c.key === 'potential' && v === 'Bounced') return `<span class="pill red">Bounced</span>`;
  if (c.key === 'status') return `<span class="pill ${v === 'Existing Investor' ? 'green' : v === 'Prospect' ? 'blue' : 'grey'}">${esc(v)}</span>`;
  return esc(v);
}
function gridHtml() {
  const ds = S.DATASETS[state.ds]; const cols = visibleCols(state.ds); const rows = gridRows(); const total = baseRows().length;
  let left = 34; const stickyLeft = {}; cols.forEach(c => { if (c.sticky) { stickyLeft[c.key] = left; left += c.w; } });
  const th = cols.map(c => `<th class="${c.sticky ? 'sticky' : ''}" style="min-width:${c.w}px;${c.sticky ? 'left:' + stickyLeft[c.key] + 'px' : ''}"><div class="h" onclick="A.hdrMenu(event,'${c.key}')" title="${esc(c.note || c.label)}">${esc(c.label)}${c.confidential ? '<span class="ctag">&#128274; restricted</span>' : ''}${c.campaign ? '<span class="ctag">list</span>' : ''}${c.owner ? `<span class="ctag">${c.owner === me().id ? (c.scope === 'team' ? 'mine, team can view' : 'only me') : 'personal - ' + esc(uname(c.owner).split(' ')[0])}</span>` : ''}<span class="fx ${state.filters[c.key] ? 'on' : ''}">${state.sort && state.sort.key === c.key ? (state.sort.dir === 'asc' ? '&#8593;' : '&#8595;') : '&#9662;'}</span></div></th>`).join('');
  const allSel = rows.length && rows.every(r => state.sel.has(r.id));
  const body = rows.slice(0, 400).map(r => `<tr class="${state.sel.has(r.id) ? 'sel' : ''}"><td class="ck sticky" style="left:0"><input type="checkbox" ${state.sel.has(r.id) ? 'checked' : ''} onchange="A.selRow('${r.id}',this.checked)"></td>${cols.map(c => { const lvl = colLevel(c); const ed = lvl === 'edit' && !c.system; return `<td class="${c.sticky ? 'sticky' : ''} ${c.confidential || c.owner ? 'tint' : ''} ${c.type === 'num' ? 'num' : ''} ${c.key === 'sno' ? 'rn' : ''} ${ed ? 'edit' : 'ro'} ${c.link ? 'link' : ''}" style="${c.sticky ? 'left:' + stickyLeft[c.key] + 'px' : ''}" ${ed ? `ondblclick="A.editCell('${r.id}','${c.key}')"` : ''} title="${ed ? 'Double-click to edit' : lvl === 'masked' ? 'Masked for your role' : 'Read-only for your role'}">${cellHtml(r, c)}</td>`; }).join('')}</tr>`).join('');
  const wm = ['RM', 'RH', 'ADMIN'].includes(role()) ? `<div class="wm">${Array.from({ length: 12 }, (_, i) => `<span style="left:${(i % 4) * 26}%;top:${Math.floor(i / 4) * 30 + 8}%">${esc(me().name)} - ${S.fmt(S.TODAY)} - Strictly Confidential</span>`).join('')}</div>` : '';
  return `<div class="gridwrap">${wm}<div class="gridscroll"><table class="xl"><thead><tr><th class="ck sticky" style="left:0"><input type="checkbox" ${allSel ? 'checked' : ''} onchange="A.selAll(this.checked)"></th>${th}</tr></thead><tbody>${body || `<tr><td colspan="${cols.length + 1}" style="height:80px;text-align:center;color:var(--slate)">No rows match. <a onclick="A.clearAll()">Clear filters</a></td></tr>`}</tbody></table></div>
  <div class="statusbar"><span>Ready</span><span>Filter Mode</span><span><span class="n">${rows.length}</span> of <span class="n">${total}</span> records found${rows.length > 400 ? ' (first 400 shown)' : ''}</span><span>${cols.length} columns visible${ds.cols.filter(c => !c.owner).length - cols.filter(c => !c.owner).length ? ` - <span class="n">${ds.cols.filter(c => !c.owner).length - cols.filter(c => !c.owner).length}</span> not open to your role` : ''}</span><span class="sp"></span><span>${state.sel.size ? state.sel.size + ' selected' : ''}</span><span>${ds.file}</span></div></div>`;
}

// ---------------- pages: login ----------------
PAGES.login = () => {
  const P = [['sumeet', 'Super Admin - Sumeet Narang', 'Everything: every row, every column, access, audit log, exports, MIS. Also an RM with his own book of about 50.'], ['mudit', 'Super Admin - Mudit Verma', 'The second Super Admin. Same rights. Each is told when the other exports or changes access.'], ['sameer', 'System Admin - Sameer Kulkarni', 'Runs the system: users, imports, errors, backups. Sees the structure, not the names - personal details are masked.'], ['devika', 'Regional Head - Devika Iyer (West)', 'All investors in the West and those covered by her RMs. No restricted columns, no export.'], ['riya', 'Relationship Manager - Riya Mehta', 'Only the rows where she is RM1 or RM2. Logs meetings by voice, keeps her own follow-up column, works her tasks.']];
  const sel = state.persona || 'sumeet'; const u = S.USERS[sel];
  return protoStrip() + `<div class="login"><div class="left"><img class="logo" src="samara_logo.png" alt="Samara Capital"><h1>Client Solutions<br>Group</h1><p>One place for every investor relationship Samara has - acquisition, onboarding and servicing - with the Excel feel the team already works in, and the access control Excel cannot give.</p>
  <ul><li>Row access: an RM sees their book, a regional head their region, the two Super Admins everything.</li><li>Column access: a restricted product column exists only for the people it is switched on for.</li><li>Excel in, Excel out: files are uploaded within each person's rights, and the whole database can be taken out as one workbook by a Super Admin.</li><li>Every cell change, view, export and email is in the audit trail with the old and new value.</li><li>Investors sign in with mobile and OTP; documents open watermarked, downloads are tracked.</li></ul>
  <div class="lfoot">Strictly Confidential. Not for Distribution. Prototype on invented data.</div></div>
  <div class="right"><h2>Sign in</h2><div class="muted small">Pick a persona to see what that person sees. Same data, different access.</div>
  <div class="personas">${P.map(([id, t, d]) => `<div class="persona ${sel === id ? 'on' : ''}" onclick="A.pickPersona('${id}')"><div class="avatar ${S.USERS[id].role === 'SUPER' ? '' : 'ink'}">${S.USERS[id].initials}</div><div><b>${t}</b><span>${d}</span></div></div>`).join('')}
  <div class="persona inv ${sel === 'nandini' ? 'on' : ''}" onclick="A.pickPersona('nandini')"><div class="avatar ink">NR</div><div><b>Investor - Nandini Rao</b><span>CIO, Vasudha Family Trust. Mobile and OTP on the phone: holdings, watermarked documents, capital calls, her RM.</span></div></div></div>
  <div class="loginbox"><div class="field"><label>${u.role === 'INVESTOR' ? 'Mobile number' : 'Samara work account'}</label><input value="${u.login}" readonly></div><button class="btn primary" style="width:100%;justify-content:center;padding:11px" onclick="A.login('${sel}')">${u.role === 'INVESTOR' ? 'Send OTP' : 'Sign in with Microsoft'} as ${u.name}</button><div class="hint" style="margin-top:8px">In the build: staff sign in with their Samara Microsoft 365 account and its second factor, so there is no separate password; investors use mobile and OTP; sessions close after 30 minutes idle.</div></div></div></div>`;
};

// ---------------- pages: investors grid ----------------
PAGES.investors = () => {
  const ds = S.DATASETS[state.ds]; const views = S.VIEWS.filter(v => v.ds === state.ds && (role() === 'SUPER' || v.owner === me().id || (S.USERS[v.owner] || {}).role === 'SUPER'));
  const nf = Object.keys(state.filters).length + (state.special ? 1 : 0);
  const act = state.sel.size ? `<div class="actbar"><b>${state.sel.size} selected</b><span class="muted">- the "Y Y Y then pull the emails" step, done in one place</span><span class="sp"></span>
    <button class="btn sm" onclick="A.bulkSet()">Set a column value</button><button class="btn sm" onclick="A.taskSel()">Create task</button><button class="btn sm" onclick="A.followUp()">Follow-up from a script</button><button class="btn sm accent" onclick="A.emailSel()">&#9993; Email selected (BCC)</button><button class="btn sm ghost" onclick="A.clearSel()">Clear</button></div>` : '';
  return page('#investors', `<div class="pagehead"><div><h1>Investors</h1><p>The two working masters, side by side, with Excel's filters and sorting - and with access decided per row and per column instead of per file.</p></div><span class="sp"></span>
  ${role() === 'SUPER' || (S.SETTINGS.personalCols[role()] && ['RH', 'RM'].includes(role())) ? `<button class="btn" onclick="A.addCol()">+ Add column</button>` : ''}${role() === 'SUPER' || (S.UPLOAD[role()] || {}).on ? `<a class="btn" href="#data">Import from Excel</a>` : ''}<button class="btn" onclick="A.exportGrid()" title="${canExport() ? 'Export with reason - logged' : 'Export is restricted to the two Super Admins'}">&#8681; Export${canExport() ? '' : ' <span class="lock">&#128274;</span>'}</button></div>
  <div class="scope">${scopeText(state.ds)}</div>
  <div class="tbar"><div class="tabs">${Object.values(S.DATASETS).map(d => `<a class="${state.ds === d.key ? 'on' : ''}" onclick="A.setDs('${d.key}')">${d.short} <span class="muted">${scopeRows(d.key).length}</span></a>`).join('')}</div>
  <div class="search">&#128269; <input placeholder="Search any column" value="${esc(state.q)}" oninput="A.setQ(this.value)"></div>
  <select class="sel" onchange="A.setView(this.value)"><option value="">Saved views...</option>${views.map(v => `<option value="${v.id}" ${state.view === v.id ? 'selected' : ''}>${esc(v.name)}</option>`).join('')}</select>
  <button class="btn sm" onclick="A.saveView()">Save view</button>${nf ? `<span class="pill orange">${nf} filter${nf > 1 ? 's' : ''} on</span><button class="btn sm ghost" onclick="A.clearAll()">Clear</button>` : ''}<span class="sp"></span><span class="small muted">Double-click a cell to edit - click a header for sort and filter</span></div>
  ${act}<div id="gridhost">${gridHtml()}</div>`, true);
};

// ---------------- router ----------------
function render() {
  const h = (location.hash || '#login').slice(1); const [p, ...rest] = h.split('/');
  if (!me() && p !== 'login') { location.hash = '#login'; return; }
  if (me() && me().role === 'INVESTOR' && !['login', 'portal'].includes(p)) { location.hash = '#portal'; return; }
  const fn = PAGES[p] || PAGES.home; const sy = window.scrollY, gs = $('.gridscroll'); const gsx = gs ? [gs.scrollLeft, gs.scrollTop] : null;
  $('#app').innerHTML = ico(fn(...rest)); closePop();
  if (state.lastHash !== h) { window.scrollTo(0, 0); state.lastHash = h; } else { window.scrollTo(0, sy); const g2 = $('.gridscroll'); if (g2 && gsx) { g2.scrollLeft = gsx[0]; g2.scrollTop = gsx[1]; } }
}
window.addEventListener('hashchange', render);
window.addEventListener('DOMContentLoaded', render);
