{
/* ---------- helpers ---------- */
new MutationObserver(() => { for (const c of document.querySelectorAll(".stack td:not([data-l])")) { let i = 0, p = c; while (p = p.previousElementSibling) i += p.colSpan; c.dataset.l = c.closest("table").rows[0].cells[i]?.textContent || ""; } }).observe(document.body, {childList: true, subtree: true});
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
const store = {
  get(k, d) { try { const v = localStorage.getItem("pmbti_" + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem("pmbti_" + k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem("pmbti_" + k); } catch (e) {} }
};
const rid = (n = 10) => { const a = "abcdefghijkmnpqrstuvwxyz23456789"; let s = ""; const r = crypto.getRandomValues(new Uint8Array(n)); r.forEach(x => s += a[x % a.length]); return s; };
const toast = m => { const t = $("#toast"); t.textContent = m; t.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 2600); };
const fmtDate = ts => { const d = new Date(ts); return d.toLocaleDateString(undefined, {day:"numeric", month:"short", year:"numeric"}); };
const LBY = Object.fromEntries(LEADERS.map(l => [l.id, l]));
const ISSUE = Object.fromEntries(ISSUES.map(i => [i.k, i]));
const ISSUE_WIKI = {housing:"Public_housing",trade:"Free_trade",environment:"Environmental_law",healthcare:"Universal_health_care",taxes:"Progressive_tax",education:"State_school",defense:"National_security",stateOwnership:"Nationalization",international:"Multilateralism",civilRights:"Civil_and_political_rights"};

/* ---------- platform capabilities (shared storage, downloads) ---------- */
let DB = null, UID = null, DL = null, USERCAP = null;
const capsReady = (async () => {
  try {
    if (!window.claude || !window.claude.use) return;
    const [db, u, dl] = await Promise.all([claude.use("db"), claude.use("user"), claude.use("downloads")]);
    DB = db; USERCAP = u; DL = dl;
    if (u) { try { UID = await u.id(); } catch (e) {} }
  } catch (e) {}
})();
capsReady.then(async () => {
  await Shares.load();
  if (curRoute() === "results" && $("#shareSec") && R) drawShareSec(compute(R));
});

/* ---------- illustrations ---------- */
const TEMP = t => t[1] === "N" ? (t[2] === "T" ? "NT" : "NF") : (t[3] === "J" ? "SJ" : "SP");
const PAL = {NT:["#163a5f","#3cc0bb"], NF:["#0b6b6d","#7fe3d4"], SJ:["#1f4f82","#9cc9e8"], SP:["#2f5d73","#86d6cb"]};
const hash = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const ASSET_BASE = (() => { const s = document.querySelector('script[src*="js/app.js"]'); return s ? new URL("../", s.src).href : ""; })();
const photoSrc = id => /^data:/.test(PHOTOS[id]) ? PHOTOS[id] : ASSET_BASE + PHOTOS[id];
function portrait(l) {
  if (PHOTOS[l.id]) return `<img class="pimg" src="${photoSrc(l.id)}" alt="Photo of ${esc(l.name)}" decoding="async">`;
  const [bg, fg] = PAL[TEMP(l.type)], h = hash(l.id);
  const words = l.name.replace(/\./g, "").split(/\s+/).filter(w => /^\p{Lu}/u.test(w));
  const ini = (words[0][0] + (words.length > 1 ? words[words.length - 1][0] : "")).toUpperCase();
  const cx = 120 + (h % 70), cy = 20 + (h >> 3) % 50, sw = (h >> 5) % 3;
  return `<svg viewBox="0 0 200 200" role="img" aria-label="Illustration of ${esc(l.name)}"><rect width="200" height="200" fill="${bg}"/>
  <circle cx="${cx}" cy="${cy}" r="78" fill="${fg}" opacity=".14"/><circle cx="${cx}" cy="${cy}" r="46" fill="${fg}" opacity=".16"/>
  <path d="M0 ${150 + sw * 8} Q100 ${120 + sw * 10} 200 ${160 - sw * 6} V200 H0z" fill="#000" opacity=".12"/>
  <path d="M28 200c5-46 35-68 72-68s67 22 72 68z" fill="${fg}" opacity=".95"/>
  <path d="M84 134l16 24 16-24z" fill="${bg}" opacity=".55"/>
  <circle cx="100" cy="88" r="37" fill="${fg}"/><circle cx="100" cy="88" r="37" fill="#fff" opacity=".12"/>
  <text x="100" y="98" text-anchor="middle" font-family="Plus Jakarta Sans,sans-serif" font-weight="700" font-size="27" fill="${bg}">${esc(ini)}</text>
  <rect x="12" y="12" width="58" height="26" rx="8" fill="#000" opacity=".28"/>
  <text x="41" y="30" text-anchor="middle" font-family="Plus Jakarta Sans,sans-serif" font-weight="700" font-size="14" fill="#fff">${l.type}</text></svg>`;
}

function photoCredit(l) {
  const c = PHOTO_CREDITS[l.id]; if (!c) return "";
  const lic = c.licUrl ? `<a href="${c.licUrl}" target="_blank" rel="noopener">${esc(c.lic)}</a>` : esc(c.lic);
  return `<p class="credit">Photo: ${c.by === "See source page" ? "" : esc(c.by) + " · "}${c.lic === "See source page" ? "" : lic + " · "}<a href="${c.src}" target="_blank" rel="noopener">Wikimedia Commons</a>. Cropped and resized.</p>`;
}

/* ---------- hero picture: a chamber of 16 wedges, one per type (interactive) ---------- */
(() => {
  const order = ["ISTJ","ISFJ","ESTJ","ESFJ","ISTP","ISFP","ESTP","ESFP","INFJ","INFP","ENFJ","ENFP","INTJ","INTP","ENTJ","ENTP"];
  const cx = 300, cy = 300, rows = 8, r0 = 120, r1 = 276, groups = order.map(() => []);
  for (let row = 0; row < rows; row++) {
    const r = r0 + (r1 - r0) * row / (rows - 1), n = Math.round(Math.PI * r / 19.5);
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1), ang = Math.PI * (1 - t), w = Math.min(15, Math.floor(t * 16));
      groups[w].push(`<circle cx="${(cx + r * Math.cos(ang)).toFixed(1)}" cy="${(cy - r * Math.sin(ang)).toFixed(1)}" r="7" style="animation-delay:${(row * 60 + t * 300) | 0}ms"/>`);
    }
  }
  const pt = (r, a) => `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy - r * Math.sin(a)).toFixed(1)}`;
  const sector = w => { const a0 = Math.PI * (1 - w / 16), a1 = Math.PI * (1 - (w + 1) / 16), R = r1 + 14, q = r0 - 14;
    return `M${pt(q, a0)} L${pt(R, a0)} A${R} ${R} 0 0 1 ${pt(R, a1)} L${pt(q, a1)} A${q} ${q} 0 0 0 ${pt(q, a0)}Z`; };
  const stage = $("#heroStage"); stage.removeAttribute("aria-hidden");
  stage.innerHTML = `<svg class="hemi" viewBox="-52 -14 704 330" role="group" aria-label="The 16 leadership types. Hover or tap a section to preview it.">
    ${groups.map((g, w) => `<g class="wg ${w % 2 ? "a" : "b"}" data-w="${w}">${g.join("")}</g>`).join("")}
    <line class="tick" id="hTick"/><text class="lbl" id="hLbl"></text>
    <text class="big" x="300" y="268" text-anchor="middle">16</text><text class="cap" x="300" y="294" text-anchor="middle">leadership types</text>
    ${order.map((t, w) => `<path class="hit" d="${sector(w)}" data-w="${w}" tabindex="0" role="button" aria-label="Preview ${t}, ${esc(TYPES[t][0])}"/>`).join("")}</svg>
  <div class="rcard" aria-live="polite"><div class="rbody" id="hBody"></div></div>`;
  const svg = $(".hemi", stage), body = $("#hBody");
  let cur = -1, user = false, back = null;
  const home = order.indexOf("INTJ");
  const show = w => {
    if (w === cur) return; cur = w;
    $$(".wg", svg).forEach(g => g.classList.toggle("on", +g.dataset.w === w));
    const mid = Math.PI * (1 - (w + .5) / 16), left = Math.cos(mid) < 0;
    const [tx, ty] = [cx + 284 * Math.cos(mid), cy - 284 * Math.sin(mid)], [lx, ly] = [cx + 304 * Math.cos(mid), cy - 304 * Math.sin(mid)];
    const tk = $("#hTick"), lb = $("#hLbl");
    tk.setAttribute("x1", tx.toFixed(1)); tk.setAttribute("y1", ty.toFixed(1)); tk.setAttribute("x2", lx.toFixed(1)); tk.setAttribute("y2", ly.toFixed(1));
    lb.setAttribute("x", (lx + (left ? -4 : 4)).toFixed(1)); lb.setAttribute("y", (ly - 4).toFixed(1)); lb.setAttribute("text-anchor", left ? "end" : "start");
    lb.textContent = order[w];
    const t = order[w], l = LEADERS.find(x => x.type === t);
    body.classList.add("out");
    setTimeout(() => {
      if (cur !== w) return;
      body.innerHTML = `<div><div class="rl">${w === home ? "Sample result" : "Preview"}</div><div class="tp">${t}</div><div class="nk">${esc(TYPES[t][0])}</div></div>
        <a class="rr" href="#leader-${l.id}">${portrait(l)}<div><span class="small mute">Example leader</span><b>${esc(l.name)}</b></div></a>`;
      body.classList.remove("out");
    }, cur === w && body.innerHTML ? 180 : 0);
  };
  const pick = e => { const h = e.target.closest(".hit"); if (!h) return; clearTimeout(back); show(+h.dataset.w); };
  svg.addEventListener("pointerover", pick); svg.addEventListener("click", pick); svg.addEventListener("focusin", pick);
  svg.addEventListener("keydown", e => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); clearTimeout(back); const n = (cur + (e.key === "ArrowRight" ? 1 : 15)) % 16; show(n); $$(".hit", svg)[n].focus(); } });
  svg.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") { clearTimeout(back); back = setTimeout(() => show(home), 600); } });
  show(home);
  setTimeout(() => svg.classList.add("ready"), 1600);
})();

/* ---------- quiz state ---------- */
let S = store.get("progress4", null);   // in-progress quiz
let R = store.get("result4", null);     // last completed result
const saveS = () => S ? store.set("progress4", S) : store.del("progress4");
const saveR = () => R ? store.set("result4", R) : store.del("result4");
const steps = st => st.route === "known" ? LQ : [...PQ, ...LQ];

function startQuiz(routeName, known) {
  S = {sid: rid(12), route: routeName, known: known || null, ans: {}, idx: 0, t: Date.now()};
  saveS(); navTo("quiz");
}

/* ---------- scoring ---------- */
function compute(r) {
  const dims = DIMS.map((d, i) => {
    if (r.route === "known") return {d, letter: r.known[i], self: true};
    let a = 0, b = 0, sk = 0;
    PQ.filter(q => q.d === d.k).forEach(q => { const v = r.ans[q.id]; if (v === "a") a++; else if (v === "b") b++; else sk++; });
    const letter = a >= b ? d.a : d.b;
    return {d, a, b, sk, letter, tie: a === b, pct: a + b ? Math.round(Math.max(a, b) / (a + b) * 100) : 50};
  });
  const type = dims.map(x => x.letter).join("");
  const pAns = r.route === "known" ? r.known.split("").map((L, i) => ({i, L})) : PQ.filter(q => r.ans[q.id] === "a" || r.ans[q.id] === "b").map(q => { const d = DIMS.find(x => x.k === q.d); return {id: q.id, L: r.ans[q.id] === "a" ? d.a : d.b}; });
  const lAns = LQ.map((q, i) => ({q, i, v: r.ans[q.id]})).filter(x => x.v);
  const answered = pAns.length + lAns.length;
  const totalQ = steps(r).length;
  const skipped = steps(r).filter(q => !r.ans[q.id]).length;
  const ranked = LEADERS.map(l => {
    const pm = r.route === "known" ? pAns.filter(p => l.type[p.i] === p.L).length : pAns.filter(p => l.type.includes(p.L)).length;
    const lm = lAns.filter(x => l.lead[x.i] === x.v).length;
    const m = pm + lm;
    return {l, pm, lm, m, pct: answered ? Math.round(m / answered * 100) : 0};
  }).sort((x, y) => y.pct - x.pct || (y.l.type === type) - (x.l.type === type) || y.lm - x.lm || LEADERS.indexOf(x.l) - LEADERS.indexOf(y.l));
  return {dims, type, pAns, lAns, answered, totalQ, skipped, ranked, top: ranked.slice(0, 3)};
}

/* ---------- router: clean paths on a normal web host, #name inside the Claude artifact ---------- */
const APP_SRC = (document.querySelector('script[src*="js/app.js"]') || {}).src;
const PATH_MODE = !!APP_SRC && /^https?:$/.test(location.protocol);
const BASE = PATH_MODE ? new URL("../", APP_SRC).pathname : "";
const RESERVED = new Set(["main"]);
function curRoute() {
  if (!PATH_MODE) return decodeURIComponent(location.hash.slice(1)) || "home";
  const p = decodeURIComponent(location.pathname.startsWith(BASE) ? location.pathname.slice(BASE.length) : "").replace(/\/+$/, "");
  return p || "home";
}
const routeUrl = name => PATH_MODE ? BASE + (name === "home" ? "" : name + "/") : "#" + name;
function navTo(name, replace) {
  if (!PATH_MODE) { if (replace) location.replace("#" + name); else location.hash = name; return; }
  if (curRoute() === name && !replace) { route(false); return; }
  history[replace ? "replaceState" : "pushState"](null, "", routeUrl(name)); route(false);
}
function linkify(rootEl) {
  if (!PATH_MODE) return;
  const list = [...rootEl.querySelectorAll('a[href^="#"]')]; if (rootEl.matches && rootEl.matches('a[href^="#"]')) list.push(rootEl);
  list.forEach(x => { const n = x.getAttribute("href").slice(1); if (!n || RESERVED.has(n)) return; x.dataset.r = n; x.setAttribute("href", routeUrl(n)); });
}
if (PATH_MODE) {
  if (location.hash.length > 1 && !RESERVED.has(location.hash.slice(1))) history.replaceState(null, "", routeUrl(decodeURIComponent(location.hash.slice(1))));
  linkify(document.body);
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => n.nodeType === 1 && linkify(n)))).observe(document.body, {childList: true, subtree: true});
  document.addEventListener("click", e => {
    const sk = e.target.closest('a[href="#main"]');
    if (sk) { e.preventDefault(); const mn = $("#main"); mn.setAttribute("tabindex", "-1"); mn.focus(); return; }
    const x = e.target.closest("a[data-r]"); if (!x || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault(); navTo(x.dataset.r);
  });
  addEventListener("popstate", () => route(false));
}

const view = $("#view"), home = $('[data-view="home"]');
const TITLES = {start:"Start", quiz:"Quiz", results:"Your result", "issue-check":"Issue check", politicians:"Politicians", issues:"Issue library", workshop:"Workshop kit", about:"About & methodology"};
let lastRoute = "home";
function route(silent) {
  const h = curRoute();
  menu(false);
  const sect = h.startsWith("leader-") ? "politicians" : (h.startsWith("issue-") && h !== "issue-check") ? "issues" : h;
  $$(".nav a").forEach(a => a.setAttribute("aria-current", (a.dataset.r || a.getAttribute("href").slice(1)) === sect ? "page" : "false"));
  if (h === "home" || h === "how") {
    home.hidden = false; view.hidden = true; document.title = "Political MBTI · What kind of political leader are you?";
    renderResume();
    if (h === "how") $("#how-anchor").scrollIntoView({behavior: silent ? "auto" : "smooth"}); else if (!silent) scrollTo(0, 0);
    lastRoute = h; return;
  }
  home.hidden = true; view.hidden = false;
  let fn = VIEWS[h], arg = null;
  if (!fn) {
    const m = h.match(/^(leader|issue|s|r)-(.+)$/);
    if (m) { fn = {leader: vLeader, issue: vIssue, s: vShared, r: vShared}[m[1]]; arg = m; }
  }
  if (!fn) fn = vNotFound;
  const keepScroll = silent && h === lastRoute;
  fn(arg);
  if (h !== "quiz" && h !== "issue-check") { view.classList.remove("enter"); void view.offsetWidth; view.classList.add("enter"); }
  document.title = (TITLES[h] || (arg && arg[1] === "leader" && LBY[arg[2]] ? LBY[arg[2]].name : "Political MBTI")) + " · Political MBTI";
  if (!keepScroll) scrollTo(0, 0);
  lastRoute = h;
}
if (!PATH_MODE) addEventListener("hashchange", () => route(false));

/* ---------- day / night mode (starts in day mode) ---------- */
const root = document.documentElement;
const mode = () => root.getAttribute("data-mode") === "dark" ? "dark" : "light";
const syncMode = () => $("#theme").setAttribute("aria-label", mode() === "dark" ? "Switch to day mode" : "Switch to night mode");
$("#theme").onclick = () => { const next = mode() === "dark" ? "light" : "dark"; root.setAttribute("data-mode", next); try { localStorage.setItem("pmbti_theme", next); } catch (e) {} syncMode(); };
syncMode();

/* ---------- mobile menu ---------- */
const mbtn = $("#mbtn"), mnav = $("#mnav");
function menu(open) {
  mbtn.setAttribute("aria-expanded", open); mbtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  mnav.classList.toggle("open", open); document.body.style.overflow = open ? "hidden" : "";
  if (open) mnav.querySelector("a").focus();
}
mbtn.addEventListener("click", () => menu(mbtn.getAttribute("aria-expanded") !== "true"));
mnav.addEventListener("click", e => { if (e.target.closest("a")) menu(false); });
addEventListener("keydown", e => { if (e.key === "Escape" && mnav.classList.contains("open")) { menu(false); mbtn.focus(); } });
matchMedia("(min-width:1100px)").addEventListener("change", e => { if (e.matches) menu(false); });

/* ---------- home resume ---------- */
function renderResume() {
  const el = $("#resume");
  if (S) {
    const n = steps(S).length;
    el.innerHTML = `<div class="resume"><span><b>Quiz in progress</b><span class="mute">Question ${Math.min(S.idx + 1, n)} of ${n}</span></span><a class="btn btn-p btn-s" href="#quiz">Continue</a></div>`;
  } else if (R) {
    el.innerHTML = `<div class="resume"><span><b>Welcome back</b><span class="mute">Your last result: ${esc(compute(R).type)}</span></span><a class="btn btn-p btn-s" href="#results">See result</a></div>`;
  } else el.innerHTML = "";
}

/* ---------- START (route choice) ---------- */
function vStart() {
  let pick = null;
  const n = S ? steps(S).length : 0;
  view.innerHTML = `<div class="wrap">
    ${S ? `<div class="card" style="margin-bottom:32px;display:flex;flex-wrap:wrap;gap:16px;align-items:center;justify-content:space-between"><div><b>Pick up where you left off?</b><div class="mute small">Question ${Math.min(S.idx + 1, n)} of ${n} · progress saved on this device</div></div><div class="row"><a class="btn btn-p btn-s" href="#quiz">Resume</a><button class="btn btn-g btn-s" id="discard">Start over</button></div></div>` : ""}
    <div class="ph"><h1>How would you like to begin?</h1><p>Both routes end at the same place: 10 leadership questions and your historical match. You can change your type later on the results page.</p></div>
    <div class="routes">
      <div class="card route"><span class="tag">A</span><h3>I already know my MBTI</h3><p class="mute">Pick your type to skip the personality questions. You’ll answer 10 leadership questions.</p>
        <div class="tgrid" role="group" aria-label="Choose your type">${Object.keys(TYPES).sort().map(t => `<button type="button" data-t="${t}" aria-pressed="false">${t}</button>`).join("")}</div>
        <button class="btn btn-p go" id="goKnown" disabled><span id="pk">Choose a type above</span></button></div>
      <div class="card route"><span class="tag">B</span><h3>Help me find my type</h3><p class="mute">Answer 12 quick personality questions, then 10 leadership questions. About 5 minutes.</p>
        <ul class="blist mute"><li>One question per screen</li><li>Progress saved if you leave</li><li>Answers stay on your device</li></ul>
        <button class="btn btn-p go" id="goFull">Start personality questions</button></div>
    </div>
    <p class="mute small" style="margin-top:24px">Results are illustrative, not diagnostic. MBTI is a popular personality framework, not a scientific test of leadership ability.</p></div>`;
  $$(".tgrid button", view).forEach(b => b.onclick = () => { pick = b.dataset.t; $$(".tgrid button", view).forEach(x => x.setAttribute("aria-pressed", x === b)); $("#pk").textContent = "Continue with " + pick; $("#goKnown").disabled = false; });
  $("#goKnown").onclick = () => pick && startQuiz("known", pick);
  $("#goFull").onclick = () => startQuiz("full");
  const d = $("#discard"); if (d) d.onclick = () => { S = null; saveS(); vStart(); toast("Progress cleared"); };
}

/* ---------- QUIZ ---------- */
function vQuiz() {
  if (!S) { navTo("start", true); return; }
  view.innerHTML = `<div class="wrap qwrap"><div class="qtop"><span id="qsec" class="chip"></span><span id="qcount" class="mute"></span></div>
    <div class="bar" role="progressbar" aria-label="Quiz progress" aria-valuemin="0" aria-valuemax="100" id="qbar"><b></b></div>
    <div class="card qcard"><div class="qhead"><span class="mute small" id="qlab"></span><button class="skip" id="qskip">Skip <span aria-hidden="true">→</span></button></div><div class="qbody" id="qbody"></div>
      <div class="qnav"><button class="btn btn-g" id="qback">Back</button><button class="btn btn-p" id="qnext">Next</button></div></div>
    <p class="qhint">Skipped questions are left out of your score. <span id="qsaved"></span></p></div>`;
  $("#qback").onclick = () => go(-1);
  $("#qnext").onclick = () => go(1);
  $("#qskip").onclick = () => { S.ans[steps(S)[S.idx].id] = null; go(1, true); };
  drawQ();
}
function drawQ(dir) {
  const list = steps(S), i = S.idx, q = list[i], n = list.length;
  const isL = LQ.includes(q), pn = S.route === "known" ? 0 : PQ.length;
  $("#qsec").textContent = isL ? "Leadership match" : "Personality";
  $("#qcount").textContent = `Question ${i + 1} of ${n}`;
  const answered = list.filter(x => x.id in S.ans).length;
  $("#qbar b").style.width = (answered / n * 100) + "%"; $("#qbar").setAttribute("aria-valuenow", Math.round(answered / n * 100));
  const opts = isL ? q.o : [q.a, q.b];
  const body = $("#qbody");
  const paint = () => {
    $("#qlab").textContent = isL ? `Leadership question ${i - pn + 1} of ${LQ.length} · ${q.h}` : `Personality question ${i + 1} of 12`;
    body.innerHTML = `<h2 id="qh">${esc(q.q)}</h2><div class="opts" role="radiogroup" aria-labelledby="qh">${opts.map((o, k) => `<button class="opt" role="radio" aria-checked="${S.ans[q.id] === "abc"[k]}" data-v="${"abc"[k]}"><span class="k">${"ABC"[k]}</span><span>${esc(o)}</span></button>`).join("")}</div>`;
    $$(".opt", body).forEach(b => b.onclick = () => pickOpt(b.dataset.v));
    body.className = "qbody";
  };
  if (dir) { body.classList.add(dir > 0 ? "out-l" : "out-r"); setTimeout(paint, 180); } else paint();
  $("#qback").textContent = i === 0 ? "Change route" : "Back";
  $("#qnext").textContent = i === n - 1 ? "See my result" : "Next";
  $("#qnext").disabled = !S.ans[q.id];
}
function pickOpt(v) {
  const q = steps(S)[S.idx]; S.ans[q.id] = v; saveS();
  $$(".opt", view).forEach(b => b.setAttribute("aria-checked", b.dataset.v === v));
  $("#qnext").disabled = false;
  clearTimeout(pickOpt.t); pickOpt.t = setTimeout(() => go(1), 320);
}
function go(d, skipped) {
  clearTimeout(pickOpt.t);
  const list = steps(S);
  if (d < 0 && S.idx === 0) { navTo("start"); return; }
  if (d > 0 && !skipped && !S.ans[list[S.idx].id]) return;
  if (d > 0 && S.idx === list.length - 1) return finish();
  S.idx += d; saveS();
  drawQ(d);
  const s = $("#qsaved"); if (s) s.textContent = "Progress saved.";
}
function finish() {
  const list = steps(S);
  R = {sid: S.sid, route: S.route, known: S.known, ans: S.ans, issues: {}, iidx: 0, issueDone: false, at: Date.now()};
  S = null; saveS(); saveR(); navTo("results");
}
addEventListener("keydown", e => {
  if (e.target.closest("input,textarea,select") || e.metaKey || e.ctrlKey || e.altKey) return;
  const h = curRoute();
  if (h === "quiz" && S) {
    const map = {"1":"a","2":"b","3":"c",a:"a",b:"b",c:"c"}; const v = map[e.key.toLowerCase()];
    const q = steps(S)[S.idx]; const max = LQ.includes(q) ? q.o.length : 2;
    if (v && "abc".indexOf(v) < max) pickOpt(v);
  } else if (h === "issue-check" && R) {
    const k = "12345".indexOf(e.key); if (k >= 0) pickIssue(k - 2);
  }
});

/* ---------- RESULTS ---------- */
function traitBars(c) {
  return c.dims.map(x => {
    const d = x.d, left = x.letter === d.a;
    const p = x.self ? 100 : x.pct, w = (p - 50) / 50 * 50;
    const sub = x.self ? "Self-reported type" : x.a + x.b === 0 ? "All skipped — no data for this dimension" : `${Math.max(x.a, x.b)} of ${x.a + x.b} answers lean ${left ? d.an : d.bn}${x.sk ? ` · ${x.sk} skipped` : ""}${x.tie ? " · tied, shown as " + x.letter : ""}`;
    return `<div class="trait"><div class="lab"><span><b>${d.a}</b> ${d.an}</span><span>${d.bn} <b>${d.b}</b></span></div>
      <div class="tbar" role="img" aria-label="${esc(left ? d.an : d.bn)} ${x.self ? "" : p + "%"}"><i style="${left ? `right:50%;width:${Math.max(w, 3)}%` : `left:50%;width:${Math.max(w, 3)}%`}"></i></div>
      <div class="sub">${x.self ? sub : `<b>${p}% ${left ? d.an : d.bn}</b> — ${sub}`}</div></div>`;
  }).join("");
}
function whyList(c, t) {
  const l = t.l, out = [];
  const shared = l.type.split("").filter((L, i) => c.type[i] === L);
  out.push(l.type === c.type ? `You share the same type: <b>${l.type}</b> (${esc(TYPES[l.type][0])}).` : `You share ${shared.length} of 4 type letters (${shared.join(", ") || "none"}).`);
  if (c.pAns.length) out.push(c.dims[0].self ? `Your self-reported type matched ${t.pm} of 4 of ${esc(l.name)}’s letters.` : `${t.pm} of your ${c.pAns.length} personality answers point the same way as ${esc(l.name)}’s style profile.`);
  c.lAns.forEach(x => {
    const theirs = x.q.tag["abc".indexOf(l.lead[x.i])];
    out.push(l.lead[x.i] === x.v ? `Like ${esc(l.name)}, you chose: “${esc(x.q.o["abc".indexOf(x.v)].replace(/\.$/, ""))}”.` : `You differ: you chose “${esc(x.q.o["abc".indexOf(x.v)].replace(/\.$/, ""))}”, while ${esc(l.name)} is remembered for ${esc(theirs)}.`);
  });
  if (!c.lAns.length) out.push("You skipped all the leadership questions, so the match among leaders of your type is less certain.");
  return out;
}
function vResults() {
  if (!R) { view.innerHTML = `<div class="wrap"><div class="card empty"><h2>No result yet</h2><p>Take the quiz to see your leadership type and historical match.</p><a class="btn btn-p" href="#start">Start the quiz</a></div></div>`; return; }
  const c = compute(R);
  if (!c.answered) { view.innerHTML = `<div class="wrap"><div class="card empty"><h2>Not enough answers</h2><p>You skipped every question, so we can’t calculate a match.</p><a class="btn btn-p" href="#start">Try again</a></div></div>`; return; }
  const [t1, t2, t3] = c.top, l = t1.l, [nick, desc] = TYPES[c.type];
  view.innerHTML = `<div class="wrap">
  <div class="card res-hero"><div class="rh">
    <div><div class="rl">Your leadership type</div><div class="tp">${c.type}</div><div class="nk">${esc(nick)}</div><p>${esc(desc)}</p></div>
    <div class="rtools"><div class="fld"><label for="chg">Not quite you? Change type</label><select id="chg">${Object.keys(TYPES).sort().map(t => `<option ${t === c.type ? "selected" : ""}>${t}</option>`).join("")}</select></div><a class="rlink" href="#start">Retake the quiz</a></div></div></div>

  <div class="res-grid">
    <div class="card"><div class="mute small" style="font-weight:600">Top historical match</div>
      <div class="top" style="margin-top:14px">${portrait(l)}<div><h2 style="margin:0">${esc(l.name)}</h2><div class="mute">${esc(l.country)} · ${esc(l.role)} (${esc(l.years)})</div>
        <div class="row" style="margin-top:8px;gap:14px"><span class="pct">${t1.pct}%</span><span class="small mute">quiz-based match<br>${t1.m} of ${c.answered} answers aligned</span></div></div></div>
      <h3 style="margin-top:28px">Why you matched</h3><ul class="why">${whyList(c, t1).map(x => `<li>${x}</li>`).join("")}</ul>
      <p class="small mute" style="margin:16px 0 20px">Score = matching answers ÷ answers given (${t1.m} ÷ ${c.answered} = ${t1.pct}%). ${c.route === "known" ? "With a self-reported type, your 4 type letters count as 4 answers." : ""}</p>
      <a class="btn btn-p btn-s" href="#leader-${l.id}">View full profile</a>
      <h3 style="margin-top:32px">Alternative matches</h3>
      <div class="alts">${[t2, t3].map(t => `<a class="alt" href="#leader-${t.l.id}">${portrait(t.l)}<div><b>${esc(t.l.name)}</b><div class="small mute">${t.l.type} · ${esc(t.l.country)}</div><div class="small"><b style="color:var(--teal)">${t.pct}%</b> · ${t.m}/${c.answered} aligned</div></div></a>`).join("")}</div>
    </div>
    <div class="grid" style="align-content:start">
      <div class="card"><h3>Your trait chart</h3><div class="traits">${traitBars(c)}</div></div>
      ${c.skipped ? `<div class="note warn"><b>Lower coverage:</b> you skipped ${c.skipped} of ${c.totalQ} questions, so this result is based on ${c.answered} answers. <a href="#start">Retake</a> for a fuller picture.</div>` : `<div class="note">You answered all ${c.totalQ} questions.</div>`}
      <div class="disc" role="note">A leadership-style match is not policy agreement.</div>
    </div>
  </div>

  <div class="card sec" id="issueSec"></div>
  <div class="card sec" id="shareSec"></div>
  </div>`;
  $("#chg").onchange = e => { R.route = "known"; R.known = e.target.value; saveR(); vResults(); toast("Type updated to " + e.target.value); };
  drawIssueSec(c); drawShareSec(c);
}

/* ---------- ISSUE CHECK ---------- */
const SCALE = [["Strongly disagree", -2], ["Disagree", -1], ["Not sure / neutral", 0], ["Agree", 1], ["Strongly agree", 2]];
function issueRows(l) {
  return ISSUES.filter(i => l.stances[i.k]).map(i => {
    const [s, ev] = l.stances[i.k], v = R.issues[i.k];
    const you = v === undefined || v === null ? "Skipped" : SCALE.find(x => x[1] === v)[0];
    const res = v === undefined || v === null || v === 0 ? `<span class="mute">Not compared</span>` : Math.sign(v) === s ? `<span class="ok">Agree</span>` : `<span class="no">Disagree</span>`;
    return {i, s, ev, v, you, res, cmp: !(v === undefined || v === null || v === 0), agree: v && Math.sign(v) === s};
  });
}
function drawIssueSec(c) {
  const el = $("#issueSec");
  if (!R.issueDone) {
    el.innerHTML = `<div class="row" style="justify-content:space-between"><div style="max-width:40em"><span class="chip">Optional</span><h3 style="margin-top:8px">Issue check: where do you actually agree?</h3><p class="mute" style="margin:0">Answer ${ISSUES.length} short policy statements (housing, trade, environment and more). This is the <b>only</b> basis we use to say “you agree or disagree with this leader on X”.</p></div><a class="btn btn-p" href="#issue-check">${Object.keys(R.issues).length ? "Continue issue check" : "Start issue check"}</a></div>`;
    return;
  }
  const blocks = c.top.map((t, k) => {
    const rows = issueRows(t.l), cmp = rows.filter(r => r.cmp), ag = cmp.filter(r => r.agree).length;
    const table = rows.length ? `<div class="scroll"><table class="cmp stack"><thead><tr><th>Issue</th><th>Your view</th><th>${esc(t.l.name)}’s record</th><th>Result</th></tr></thead><tbody>${rows.map(r => `<tr><td><a href="#issue-${r.i.k}">${esc(r.i.t)}</a></td><td>${esc(r.you)}</td><td>${r.s > 0 ? "Supported" : "Opposed"}: ${esc(r.ev)}</td><td>${r.res}</td></tr>`).join("")}</tbody></table></div>` : `<p class="mute">The historical record doesn’t give a clear position for ${esc(t.l.name)} on these issues, so no comparison is made.</p>`;
    const sum = cmp.length ? `You agree on <b>${ag} of ${cmp.length}</b> comparable issues.` : "No comparable issues.";
    return `<details ${k === 0 ? "open" : ""} class="idet"><summary>${esc(t.l.name)} <span class="mute">· ${sum.replace(/<\/?b>/g, "").replace("You agree on ", "agree on ")}</span></summary><div style="padding-top:12px">${table}</div></details>`;
  }).join("");
  el.innerHTML = `<h3>Issue check results</h3>
  <p class="mute small" style="margin-bottom:20px">Simplified from each leader’s record; issues with no clear record are left out. <a href="#issue-check">Edit answers</a></p>${blocks}`;
}
function vIssueCheck() {
  if (!R) { navTo("start", true); return; }
  if (R.iidx >= ISSUES.length) R.iidx = 0;
  view.innerHTML = `<div class="wrap qwrap"><div class="qtop"><span class="chip">Issue check · optional</span><span id="qcount" class="mute"></span></div>
    <div class="bar" role="progressbar" aria-label="Issue check progress" id="qbar"><b></b></div>
    <div class="card qcard"><div class="qhead"><span class="mute small" id="qlab"></span><button class="skip" id="qskip">Skip <span aria-hidden="true">→</span></button></div><div class="qbody" id="qbody"></div>
      <div class="qnav"><button class="btn btn-g" id="qback">Back</button><button class="btn btn-p" id="qnext">Next</button></div></div>
    <p class="qhint">Your answers stay on this device.</p></div>`;
  $("#qback").onclick = () => igo(-1);
  $("#qnext").onclick = () => igo(1);
  $("#qskip").onclick = () => { R.issues[ISSUES[R.iidx].k] = null; igo(1, true); };
  drawI();
}
function drawI(dir) {
  const i = R.iidx, q = ISSUES[i], n = ISSUES.length, body = $("#qbody");
  $("#qcount").textContent = `Statement ${i + 1} of ${n}`;
  $("#qbar b").style.width = (Object.keys(R.issues).length / n * 100) + "%";
  const paint = () => {
    $("#qlab").innerHTML = `${esc(q.t)} · <a href="#issue-${q.k}">What is this?</a>`;
    body.innerHTML = `<h2 id="qh">“${esc(q.s)}”</h2>
      <div class="scale" role="radiogroup" aria-labelledby="qh">${SCALE.map(([lab, v], k) => `<button class="opt" role="radio" aria-checked="${R.issues[q.k] === v}" data-v="${v}" aria-keyshortcuts="${k + 1}"><span>${lab}</span></button>`).join("")}</div>`;
    $$(".opt", body).forEach(b => b.onclick = () => pickIssue(+b.dataset.v));
    body.className = "qbody";
  };
  if (dir) { body.classList.add(dir > 0 ? "out-l" : "out-r"); setTimeout(paint, 180); } else paint();
  $("#qback").textContent = "Back";
  $("#qnext").textContent = i === n - 1 ? "See comparison" : "Next";
  $("#qnext").disabled = !(q.k in R.issues) || R.issues[q.k] === null;
}
function pickIssue(v) {
  const q = ISSUES[R.iidx]; R.issues[q.k] = v; saveR();
  $$(".opt", view).forEach(b => b.setAttribute("aria-checked", +b.dataset.v === v));
  $("#qnext").disabled = false;
  clearTimeout(pickIssue.t); pickIssue.t = setTimeout(() => igo(1), 320);
}
function igo(d, skipped) {
  clearTimeout(pickIssue.t);
  if (d < 0 && R.iidx === 0) { navTo("results"); return; }
  if (d > 0 && !skipped && (R.issues[ISSUES[R.iidx].k] ?? null) === null) return;
  if (d > 0 && R.iidx === ISSUES.length - 1) { R.issueDone = true; R.iidx = 0; saveR(); navTo("results"); setTimeout(() => { const s = $("#issueSec"); if (s) s.scrollIntoView({behavior: "smooth"}); }, 80); return; }
  R.iidx += d; saveR(); drawI(d);
}

/* ---------- SHARING & FRIEND MODE ---------- */
const Shares = {
  mine: {ids: [], cards: {}}, loaded: false,
  async load() {
    if (!DB || !UID) return;
    try { const s = await DB.collection("s").doc(UID).get(); if (s.exists) { const d = s.data(); this.mine = {ids: [...(d.ids || [])], cards: {...(d.cards || {})}}; } this.loaded = true; } catch (e) {}
  },
  async write() { await DB.collection("s").doc(UID).set(JSON.parse(JSON.stringify(this.mine))); },
  async create(payload) { const id = rid(10); this.mine.ids.push(id); this.mine.cards[id] = payload; await this.write(); return id; },
  async revoke(id) { this.mine.ids = this.mine.ids.filter(x => x !== id); delete this.mine.cards[id]; await this.write(); },
  async find(id) {
    if (!DB) return undefined;
    const q = await DB.collection("s").where("ids", "array-contains", id).limit(1).get();
    if (q.empty) return null; const d = q.docs[0].data(); return (d.cards || {})[id] || null;
  }
};
const defPrefs = {EI: true, SN: true, TF: true, JP: true, match: true};
function payloadFrom(c, prefs) {
  const p = {d: {}, t: Date.now()};
  c.dims.forEach(x => { if (prefs[x.d.k]) p.d[x.d.k] = {l: x.letter, p: x.self ? null : x.pct}; });
  if (DIMS.every(d => prefs[d.k])) p.type = c.type;
  if (prefs.match) p.m = {id: c.top[0].l.id, pct: c.top[0].pct};
  return p;
}
const encodeStatic = p => "r-" + DIMS.map(d => p.d[d.k] ? p.d[d.k].l + (p.d[d.k].p ?? "") : "x").join("-") + (p.m ? "-m" + LEADERS.findIndex(l => l.id === p.m.id) + "p" + p.m.pct : "");
function decodeStatic(code) {
  const parts = code.split("-"), p = {d: {}};
  DIMS.forEach((d, i) => { const m = (parts[i] || "").match(/^([A-Z])(\d{0,3})$/); if (m && (m[1] === d.a || m[1] === d.b)) p.d[d.k] = {l: m[1], p: m[2] ? Math.min(100, +m[2]) : null}; });
  const mm = (parts[4] || "").match(/^m(\d+)p(\d+)$/); if (mm && LEADERS[+mm[1]]) p.m = {id: LEADERS[+mm[1]].id, pct: Math.min(100, +mm[2])};
  if (DIMS.every(d => p.d[d.k])) p.type = DIMS.map(d => p.d[d.k].l).join("");
  return p;
}
const SITE = "https://claude.ai/artifact/HBaSX7sgQwyqeVthjicygp";
const shareUrl = name => PATH_MODE ? location.origin + routeUrl(name) : (/^https?:$/.test(location.protocol) && !/claude/.test(location.hostname) ? location.href.split("#")[0] : SITE) + "#" + name;
function prefBoxes(prefs, idp) {
  return `<div class="pills" id="${idp}" role="group" aria-label="Traits to share">${DIMS.map(d => `<label class="pill"><input type="checkbox" data-k="${d.k}" ${prefs[d.k] ? "checked" : ""}><span>${d.a} / ${d.b}</span></label>`).join("")}<label class="pill"><input type="checkbox" data-k="match" ${prefs.match ? "checked" : ""}><span>Top match</span></label></div>`;
}
function readPrefs(id) { const p = {}; $$("#" + id + " input").forEach(i => p[i.dataset.k] = i.checked); return p; }
function drawShareSec(c) {
  const el = $("#shareSec"), prefs = store.get("sharePrefs", defPrefs), live = !!(DB && UID);
  el.innerHTML = `<h3>Share your result</h3>
  <p class="mute" style="margin-bottom:20px">Pick what friends can see. They never see your answers.</p>
  ${prefBoxes(prefs, "sp")}
  <div class="row" style="margin-top:24px"><button class="btn btn-p" id="dlCard">Download share card</button><button class="btn btn-g" id="mkLink">${live ? "Create share link" : "Copy result link"}</button></div>
  <div id="linkOut"></div>
  ${live ? `<div class="mylinks"><h3>Your share links</h3><ul class="links" id="myLinks"></ul><p class="small mute" style="margin:12px 0 0">Revoke a link to stop anyone seeing your traits.</p></div>` : `<p class="small mute" style="margin:20px 0 0">In this preview, links are snapshots and can’t be revoked.</p>`}`;
  $$("#sp input").forEach(i => i.onchange = () => store.set("sharePrefs", readPrefs("sp")));
  $("#dlCard").onclick = () => shareCard(c, readPrefs("sp"));
  $("#mkLink").onclick = async () => {
    const pr = readPrefs("sp");
    if (!DIMS.some(d => pr[d.k]) && !pr.match) { toast("Tick at least one trait to share"); return; }
    const p = payloadFrom(c, pr);
    let url;
    if (live) {
      try { const id = await Shares.create(p); url = shareUrl("s-" + id); drawLinks(); }
      catch (e) { toast("Couldn’t save the link here — copying a snapshot link instead"); url = shareUrl(encodeStatic(p)); }
    } else url = shareUrl(encodeStatic(p));
    $("#linkOut").innerHTML = `<div class="linkbox" style="margin-top:16px"><input type="text" readonly value="${esc(url)}" aria-label="Share link" id="lnk"><button class="btn btn-p btn-s" id="cpy">Copy</button></div>`;
    $("#cpy").onclick = () => copy(url, $("#lnk")); copy(url, $("#lnk"));
  };
  if (live) drawLinks();
}
function drawLinks() {
  const ul = $("#myLinks"); if (!ul) return;
  const ids = Shares.mine.ids.slice().reverse();
  ul.innerHTML = ids.length ? ids.map(id => { const p = Shares.mine.cards[id] || {}; const what = [...DIMS.filter(d => p.d && p.d[d.k]).map(d => d.a + "/" + d.b), p.m ? "top match" : ""].filter(Boolean).join(", "); return `<li><span><code>#s-${esc(id)}</code><br><span class="small mute">Shares ${esc(what)} · ${p.t ? fmtDate(p.t) : ""}</span></span><span class="row"><button class="btn btn-g btn-s" data-c="${esc(id)}">Copy</button><button class="btn btn-g btn-s" data-r="${esc(id)}">Revoke</button></span></li>`; }).join("") : `<li class="mute small">No active links yet.</li>`;
  $$("[data-c]", ul).forEach(b => b.onclick = () => copy(shareUrl("s-" + b.dataset.c)));
  $$("[data-r]", ul).forEach(b => b.onclick = async () => { try { await Shares.revoke(b.dataset.r); drawLinks(); toast("Link revoked"); } catch (e) { toast("Couldn’t revoke — try again"); } });
}
async function copy(text, input) {
  try { await navigator.clipboard.writeText(text); toast("Link copied"); }
  catch (e) { if (input) { input.focus(); input.select(); } try { document.execCommand("copy"); toast("Link copied"); } catch (e2) { toast("Select the link and copy it"); } }
}
async function shareCard(c, prefs) {
  try { await document.fonts.ready; } catch (e) {}
  const W = 1080, H = 1350, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const g = cv.getContext("2d");
  g.fillStyle = "#0f2742"; g.fillRect(0, 0, W, H);
  const grd = g.createRadialGradient(900, 1200, 50, 900, 1200, 700); grd.addColorStop(0, "rgba(60,192,187,.45)"); grd.addColorStop(1, "rgba(60,192,187,0)"); g.fillStyle = grd; g.fillRect(0, 0, W, H);
  g.fillStyle = "#7fe3d4"; g.font = "600 40px 'Plus Jakarta Sans', sans-serif"; g.fillText("Political MBTI", 80, 120);
  g.fillStyle = "#a9c3d0"; g.font = "500 34px 'Plus Jakarta Sans', sans-serif"; g.fillText("My leadership type", 80, 240);
  const all = DIMS.every(d => prefs[d.k]);
  const typeTxt = DIMS.map(d => prefs[d.k] ? c.dims[DIMS.indexOf(d)].letter : "?").join("");
  g.fillStyle = "#7fe3d4"; g.font = "700 220px 'Plus Jakarta Sans', sans-serif"; g.fillText(typeTxt, 70, 450);
  if (all) { g.fillStyle = "#fff"; g.font = "600 60px 'Plus Jakarta Sans', sans-serif"; g.fillText(TYPES[c.type][0], 80, 540); }
  let y = 640;
  c.dims.forEach((x, i) => {
    if (!prefs[x.d.k]) return; const d = x.d, left = x.letter === d.a, p = x.self ? 100 : x.pct;
    g.fillStyle = "#c4d8e2"; g.font = "600 32px 'Plus Jakarta Sans', sans-serif"; g.fillText(d.an, 80, y); const tw = g.measureText(d.bn).width; g.fillText(d.bn, W - 80 - tw, y);
    g.fillStyle = "rgba(127,227,212,.18)"; rr(g, 80, y + 18, W - 160, 26, 13); g.fill();
    const mid = W / 2, w = Math.max(10, (p - 50) / 50 * (W / 2 - 80));
    g.fillStyle = "#3cc0bb"; rr(g, left ? mid - w : mid, y + 18, w, 26, 13); g.fill();
    y += 110;
  });
  if (prefs.match) {
    const l = c.top[0].l; y = Math.max(y + 20, 1080);
    g.fillStyle = "#a9c3d0"; g.font = "500 32px 'Plus Jakarta Sans', sans-serif"; g.fillText("Top historical match · " + c.top[0].pct + "%", 80, y);
    g.fillStyle = "#fff"; g.font = "700 58px 'Plus Jakarta Sans', sans-serif"; g.fillText(l.name, 80, y + 72);
  }
  g.fillStyle = "#a9c3d0"; g.font = "500 28px 'Plus Jakarta Sans', sans-serif"; g.fillText("A leadership-style match is not policy agreement.", 80, H - 70);
  cv.toBlob(async blob => {
    const name = "political-mbti-" + typeTxt.replace(/\?/g, "x") + ".png";
    if (DL) { try { await DL.save({filename: name, data: blob}); toast("Share card saved"); return; } catch (e) { if (e && e.code === "declined") return; } }
    const url = URL.createObjectURL(blob);
    const dlg = document.createElement("dialog");
    dlg.innerHTML = `<h3>Your share card</h3><img alt="Share card showing your type" src="${url}"><p class="small mute">Press and hold (or right-click) the image to save it.</p><div class="row"><a class="btn btn-p btn-s" href="${url}" download="${name}">Download</a><button class="btn btn-g btn-s">Close</button></div>`;
    document.body.appendChild(dlg); dlg.showModal();
    dlg.querySelector("button").onclick = () => { dlg.close(); dlg.remove(); URL.revokeObjectURL(url); };
  }, "image/png");
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

function vShared(m) {
  const kind = m[1], code = m[2];
  view.innerHTML = `<div class="wrap"><div class="card empty" id="shBox">Loading shared result…</div></div>`;
  const clean = raw => {
    if (!raw || typeof raw !== "object") return null;
    const p = {d: {}}, d = raw.d && typeof raw.d === "object" ? raw.d : {};
    DIMS.forEach(x => { const v = d[x.k]; if (v && (v.l === x.a || v.l === x.b)) p.d[x.k] = {l: v.l, p: Number.isFinite(v.p) ? Math.max(0, Math.min(100, Math.round(v.p))) : null}; });
    if (DIMS.every(x => p.d[x.k])) p.type = DIMS.map(x => p.d[x.k].l).join("");
    if (raw.m && LBY[raw.m.id] && Number.isFinite(raw.m.pct)) p.m = {id: raw.m.id, pct: Math.max(0, Math.min(100, Math.round(raw.m.pct)))};
    return (Object.keys(p.d).length || p.m) ? p : null;
  };
  const show = raw => {
    const p = clean(raw);
    const box = $("#shBox");
    if (!p) { box.innerHTML = `<h2>This link isn’t available</h2><p>It may have been revoked by its owner, or it was typed incorrectly.</p><a class="btn btn-p" href="#start">Take the quiz yourself</a>`; return; }
    box.className = "card"; box.style.textAlign = "left";
    const ml = p.m && LBY[p.m.id];
    const myC = R ? compute(R) : null;
    box.innerHTML = `<span class="chip">Friend’s shared result</span>
      <h2 style="margin-top:10px">${p.type ? esc(p.type) + " · " + esc(TYPES[p.type][0]) : "Partial result"}</h2>
      <p class="mute">Only the traits your friend chose to share are shown. Their answers are never shared.</p>
      <div class="traits">${DIMS.filter(d => p.d[d.k]).map(d => { const x = p.d[d.k]; return `<div class="trait"><div class="lab"><span><b>${d.a}</b> ${d.an}</span><span>${d.bn} <b>${d.b}</b></span></div><div class="sub"><b>${x.l === d.a ? d.an : d.bn}</b>${x.p ? " · " + x.p + "%" : " · self-reported"}</div></div>`; }).join("") || `<p class="mute">No personality traits shared.</p>`}</div>
      ${ml ? `<p style="margin-top:14px">Top match: <a href="#leader-${ml.id}"><b>${esc(ml.name)}</b></a> (${p.m.pct}%)</p>` : ""}
      <div class="disc" style="margin:14px 0">A leadership-style match is not policy agreement.</div>
      <div id="cmpBox"></div>`;
    const cb = $("#cmpBox");
    if (!myC) { cb.innerHTML = `<h3>Compare with yours</h3><p class="mute">Take the quiz to compare traits with your friend.</p><a class="btn btn-p" href="#start">Take the quiz</a>`; return; }
    const prefs = store.get("sharePrefs", defPrefs);
    const draw = () => {
      const mine = readPrefs("cp"); store.set("sharePrefs", mine);
      const both = DIMS.filter(d => p.d[d.k] && mine[d.k]);
      $("#cmpOut").innerHTML = both.length ? `<div class="scroll"><table class="cmp stack"><thead><tr><th>Dimension</th><th>Friend</th><th>You</th><th></th></tr></thead><tbody>${both.map(d => { const f = p.d[d.k], y = myC.dims[DIMS.indexOf(d)]; return `<tr><td>${d.a} / ${d.b}</td><td>${f.l === d.a ? d.an : d.bn}${f.p ? " " + f.p + "%" : ""}</td><td>${y.letter === d.a ? d.an : d.bn}${y.self ? "" : " " + y.pct + "%"}</td><td>${f.l === y.letter ? `<span class="ok">Same</span>` : `<span class="mute">Different</span>`}</td></tr>`; }).join("")}</tbody></table></div>
        <p class="small mute">You match on ${both.filter(d => p.d[d.k].l === myC.dims[DIMS.indexOf(d)].letter).length} of ${both.length} dimensions you both shared.${p.m && mine.match ? ` Your top match: <b>${esc(myC.top[0].l.name)}</b>.` : ""}</p>` : `<p class="mute">No traits in common to compare. Tick a dimension your friend also shared.</p>`;
    };
    cb.innerHTML = `<h3>Compare with yours</h3><p class="mute small" style="margin-bottom:16px">Only traits you both share are compared.</p>${prefBoxes(prefs, "cp")}<div style="height:20px"></div><div id="cmpOut"></div>`;
    $$("#cp input").forEach(i => i.onchange = draw); draw();
  };
  if (kind === "r") { show(decodeStatic(code)); return; }
  capsReady.then(async () => {
    if (!DB) { show(null); $("#shBox").insertAdjacentHTML("beforeend", `<p class="small mute">Share links open on the hosted site.</p>`); return; }
    const timer = setTimeout(() => { const b = $("#shBox"); if (b && /Loading/.test(b.textContent)) b.textContent = "Still loading… the shared data can’t be reached yet."; }, 10000);
    try { const p = await Shares.find(code); clearTimeout(timer); show(p); } catch (e) { clearTimeout(timer); show(null); }
  });
}

/* ---------- POLITICIANS ---------- */
function vPoliticians() {
  const f = store.get("filters", {q: "", type: "", country: "", era: ""});
  const countries = [...new Set(LEADERS.map(l => l.country))].sort();
  const eras = ["Before 1900", "1900–1944", "1945–1979", "1980 onward"];
  view.innerHTML = `<div class="wrap"><div class="ph"><h1>Politicians</h1><p>48 historical leaders from ${countries.length} countries — three for each of the 16 types. Every profile lists achievements <i>and</i> criticisms, with sources.</p></div>
  <div class="filters">
    <div class="fld q"><label for="fq">Search</label><input type="search" id="fq" placeholder="Name or keyword" value="${esc(f.q)}"></div>
    <div class="fld"><label for="ft">Type</label><select id="ft"><option value="">All types</option>${Object.keys(TYPES).sort().map(t => `<option ${f.type === t ? "selected" : ""}>${t}</option>`).join("")}</select></div>
    <div class="fld"><label for="fc">Country</label><select id="fc"><option value="">All countries</option>${countries.map(c => `<option ${f.country === c ? "selected" : ""}>${esc(c)}</option>`).join("")}</select></div>
    <div class="fld"><label for="fe">Era (took office)</label><select id="fe"><option value="">All eras</option>${eras.map(e => `<option ${f.era === e ? "selected" : ""}>${e}</option>`).join("")}</select></div>
  </div><div class="row" style="justify-content:space-between;margin-bottom:12px"><span class="mute small" id="fcount" aria-live="polite"></span><button class="btn btn-g btn-s" id="fclr">Clear filters</button></div>
  <div class="lgrid" id="lg"></div></div>`;
  const draw = () => {
    const q = $("#fq").value.trim().toLowerCase(), ty = $("#ft").value, co = $("#fc").value, er = $("#fe").value;
    store.set("filters", {q, type: ty, country: co, era: er});
    const list = LEADERS.filter(l => (!ty || l.type === ty) && (!co || l.country === co) && (!er || l.era === er) && (!q || (l.name + " " + l.country + " " + l.actions.join(" ")).toLowerCase().includes(q)));
    $("#fcount").textContent = `${list.length} leader${list.length === 1 ? "" : "s"}`;
    $("#lg").innerHTML = list.length ? list.map(l => `<a class="card lcard" href="#leader-${l.id}"><div class="lthumb">${portrait(l)}</div><div class="top-r"><span class="chip" style="white-space:nowrap">${l.type} · ${esc(TYPES[l.type][0])}</span></div><h3>${esc(l.name)}</h3><p>${esc(l.country)} · ${esc(l.role)} · ${esc(l.years)}</p><p class="act">${esc(l.actions[0])}</p></a>`).join("") : `<div class="card empty" style="grid-column:1/-1">No leaders match these filters. <button class="btn btn-g btn-s" onclick="document.getElementById('fclr').click()">Clear filters</button></div>`;
  };
  ["fq", "ft", "fc", "fe"].forEach(id => $("#" + id).addEventListener("input", draw));
  $("#fclr").onclick = () => { $("#fq").value = ""; ["ft", "fc", "fe"].forEach(id => $("#" + id).value = ""); draw(); };
  draw();
}
function vLeader(m) {
  const l = LBY[m[2]]; if (!l) return vNotFound();
  const same = LEADERS.filter(x => x.type === l.type && x !== l);
  const st = ISSUES.filter(i => l.stances[i.k]);
  view.innerHTML = `<div class="wrap"><div class="crumbs"><a href="#politicians">← All politicians</a></div>
  <div class="prof"><div class="side">${portrait(l)}${photoCredit(l)}</div>
  <div><h1>${esc(l.name)}</h1><p><span class="chip">${l.type} · ${esc(TYPES[l.type][0])}</span></p>
    <dl class="facts"><dt>Country</dt><dd>${esc(l.country)}</dd><dt>Role</dt><dd>${esc(l.role)}</dd><dt>In office</dt><dd>${esc(l.years)}</dd><dt>Era</dt><dd>${esc(l.era)}</dd>
    <dt>Leadership style</dt><dd>${LQ.map((q, i) => esc(q.tag["abc".indexOf(l.lead[i])])).join(" · ")}</dd></dl>
    <div class="pc"><div class="card pro"><h3>Key actions</h3><ul class="blist">${l.actions.map(a => `<li>${esc(a)}</li>`).join("")}</ul></div>
    <div class="card con"><h3>Criticisms</h3><ul class="blist">${l.crit.map(a => `<li>${esc(a)}</li>`).join("")}</ul></div></div>
    <div class="card sec"><h3>Issue record</h3>${st.length ? `<p class="small mute">Used only in the optional issue check. Simplified from the historical record.</p><ul class="blist">${st.map(i => `<li><a href="#issue-${i.k}">${esc(i.t)}</a>: <b>${l.stances[i.k][0] > 0 ? "supported" : "opposed"}</b> — ${esc(l.stances[i.k][1])}</li>`).join("")}</ul>` : `<p class="mute">No clear position on our ten issues, so this leader is not compared in the issue check.</p>`}</div>
    <div class="card sec"><h3>Sources</h3><ul class="blist">${l.src.map(s => `<li><a href="${s[1]}" target="_blank" rel="noopener">${esc(s[0])}</a></li>`).join("")}${PHOTO_CREDITS[l.id] ? `<li><a href="${PHOTO_CREDITS[l.id].src}" target="_blank" rel="noopener">Photo: Wikimedia Commons</a></li>` : ""}</ul>
      <p class="small mute src-note">Last reviewed: ${fmtDate(REVIEWED + "T12:00:00")}. The type is an illustrative style profile assigned by the project team from the public record — not a clinical assessment.</p></div>
    <h3 style="margin-top:24px">Other ${l.type} leaders</h3><div class="alts">${same.map(x => `<a class="alt" href="#leader-${x.id}">${portrait(x)}<div><b>${esc(x.name)}</b><div class="small mute">${esc(x.country)} · ${esc(x.years)}</div></div></a>`).join("")}</div>
  </div></div></div>`;
}

/* ---------- ISSUE LIBRARY ---------- */
function vIssues() {
  view.innerHTML = `<div class="wrap"><div class="ph"><h1>Issue library</h1><p>Plain-language explainers for the ten issues in our issue check: what each one is, why it matters, and the strongest arguments on different sides.</p></div>
  <ul class="ilist">${ISSUES.map(i => `<li><a href="#issue-${i.k}">
    <span class="it">${esc(i.t)}</span>
    <span class="iq"><b>${esc(i.ex)}</b><span>${esc(i.what)}</span></span>
    <span class="ia"><span class="go" aria-hidden="true">→</span></span>
  </a></li>`).join("")}</ul></div>`;
}
function vIssue(m) {
  const i = ISSUE[m[2]]; if (!i) return vNotFound();
  const ls = LEADERS.filter(l => l.stances[i.k]);
  view.innerHTML = `<div class="wrap"><div class="crumbs"><a href="#issues">← Issue library</a></div>
  <div class="ph"><span class="chip">${esc(i.t)}</span><h1>${esc(i.ex)}</h1></div>
  <div class="lesson"><div class="grid">
    <div class="card"><h3>What it is</h3><p style="margin-bottom:1.6em">${esc(i.what)}</p><h3>Why it matters</h3><p style="margin:0">${esc(i.why)}</p></div>
    <div class="pc"><div class="card pro"><h3>Arguments for</h3><ul class="blist">${i.pro.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div><div class="card con"><h3>Arguments against</h3><ul class="blist">${i.con.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div></div>
  </div><aside class="grid" style="align-content:start">
    <div class="card"><h3>In the issue check</h3><p style="margin:0">We ask how much you agree that: <b>“${esc(i.s)}”</b></p></div>
    <div class="card"><h3>Leaders with a clear record</h3><ul class="blist">${ls.map(l => `<li><a href="#leader-${l.id}">${esc(l.name)}</a> <span class="mute">— ${l.stances[i.k][0] > 0 ? "supported" : "opposed"}</span></li>`).join("")}</ul></div>
    <div class="card"><h3>Sources</h3><ul class="blist"><li><a href="https://en.wikipedia.org/wiki/${ISSUE_WIKI[i.k]}" target="_blank" rel="noopener">Wikipedia: ${esc(ISSUE_WIKI[i.k].replace(/_/g, " "))}</a></li><li><a href="https://www.britannica.com/search?query=${encodeURIComponent(ISSUE_WIKI[i.k].replace(/_/g, " "))}" target="_blank" rel="noopener">Encyclopaedia Britannica</a></li></ul>
    <p class="small mute" style="margin:16px 0 0">Last reviewed ${fmtDate(REVIEWED + "T12:00:00")}. Both sides are summarised fairly, not recommended.</p></div>
  </aside></div></div>`;
}

/* ---------- WORKSHOP ---------- */
function vWorkshop() {
  view.innerHTML = `<div class="wrap"><div class="ph"><h1>Workshop kit</h1><p>Resources for teachers and student leaders running a Political MBTI session. We will add educational materials here.</p></div>
  <div class="igrid">
    ${[["Facilitator guide","A 45-minute lesson plan: warm-up, quiz, small-group discussion and wrap-up."],["Discussion prompts","Questions that move from “who did I match?” to “what made this leader effective — and what went wrong?”"],["Learning check","A 3-question check to run before and after the session to see what students learned."]].map(([t, d]) => `<div class="card"><span class="chip">Coming soon</span><h3 style="margin-top:14px">${t}</h3><p class="mute" style="margin:0">${d}</p></div>`).join("")}
  </div></div>`;
}

/* ---------- ABOUT ---------- */
function vAbout() {
  view.innerHTML = `<div class="wrap"><div><div class="ph"><h1>About &amp; methodology</h1><p>Political MBTI is a non-commercial civic-education project. It uses a familiar personality framework as a door into political history, then asks students to look at evidence.</p></div>
  <div class="card"><h2>How scoring works</h2>
    <p><b>Your type.</b> 12 personality questions, 3 for each dimension (E/I, S/N, T/F, J/P). Each answer leans one way; the side with more answers gives your letter. A tie (only possible after skips) defaults to the first letter and is flagged.</p>
    <p><b>Your match.</b> Every leader has a type and a leadership profile across 10 themes (decision-making, pace of change, power, opponents, communication, crisis, priorities, international relations, rules and the leader’s role). For each leader we count how many of your answers align: a personality answer aligns if it points to a letter in the leader’s type; a leadership answer aligns if it matches the leader’s profile.</p>
    <p class="note"><b>Score = matching answers ÷ answers you gave.</b> Example: 10 of 12 personality answers + 8 of 10 leadership answers = 18 ÷ 22 = 82%.</p>
    <p><b>“I know my MBTI”.</b> Your 4 letters count as 4 answers, plus the 10 leadership answers (14 in total).</p>
    <p style="margin:0"><b>Skips</b> are left out of the calculation, and your result shows a lower-coverage note.</p></div>
  <div class="card sec"><h2>How the leaders were chosen</h2><ul class="blist"><li>3 leaders for each of the 16 types (48 in total) who held a head-of-state or head-of-government role.</li><li>Historical figures only (none currently in office), across Africa, the Americas, Asia, Europe and Oceania, from the 1780s to the 2000s.</li><li>Each type is an illustrative style profile assigned by the project team from biographies and the public record. No leader took an MBTI test.</li><li>Every profile lists criticisms alongside achievements, cites sources and shows a “last reviewed” date.</li></ul></div>
  <div class="card sec"><h2>Limitations</h2><ul class="blist"><li>MBTI is popular but contested by psychologists; it is used here as a conversation tool, not a scientific measure.</li><li>Assigning types to historical figures is interpretation, and reasonable people will disagree.</li><li>Issue positions are simplified, and leaders acted in very different times and contexts.</li><li>15 questions cannot capture a whole personality.</li></ul></div>
  <div class="card sec"><h2>Statement of neutrality</h2><p>We do not support or oppose any party, candidate or ideology. Leaders are included for their historical significance, not as role models. A leadership-style match is not policy agreement, and the issue check reports agreement only on the specific statements you answer.</p><p style="margin:0">If something looks biased or wrong, please tell your teacher or the project team so we can review it.</p></div>
  <div class="card sec"><h2>Photo credits</h2><p>Portraits come from <a href="https://commons.wikimedia.org/" target="_blank" rel="noopener">Wikimedia Commons</a> and are used for non-commercial education, cropped and resized. Each is credited below and on the leader’s profile.</p>
    <details><summary style="cursor:pointer;font-weight:600;min-height:32px">Show all ${Object.keys(PHOTO_CREDITS).length} photo credits</summary>
    <div class="scroll" style="margin-top:12px"><table class="cmp stack"><thead><tr><th>Leader</th><th>Author</th><th>Licence</th><th>Source</th></tr></thead><tbody>${LEADERS.filter(l => PHOTO_CREDITS[l.id]).map(l => { const c = PHOTO_CREDITS[l.id]; return `<tr><td>${esc(l.name)}</td><td>${esc(c.by)}</td><td>${c.licUrl ? `<a href="${c.licUrl}" target="_blank" rel="noopener">${esc(c.lic)}</a>` : esc(c.lic)}</td><td><a href="${c.src}" target="_blank" rel="noopener">Commons page</a></td></tr>`; }).join("")}</tbody></table></div></details></div>
  <div class="card sec"><h2>Privacy</h2><p style="margin:0">Your quiz answers stay in your browser, and we don’t collect analytics. The only thing ever stored is what you choose to put in a share link: the traits you tick, never your answers. You can revoke a share link at any time.</p></div></div></div>`;
}

function vNotFound() { view.innerHTML = `<div class="wrap"><div class="card empty"><h2>Page not found</h2><p>That link doesn’t match a page on this site.</p><a class="btn btn-p" href="#home">Go home</a></div></div>`; }

const VIEWS = {start: vStart, quiz: vQuiz, results: vResults, "issue-check": vIssueCheck, politicians: vPoliticians, issues: vIssues, workshop: vWorkshop, about: vAbout};
route(true);
}
