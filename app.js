/* Fault Lines: Boundary Survey Lab. App logic. Content is in data.js. */
(function () {
  "use strict";

  const KEY = "faultlines-v1";
  const UNLOCK = /[?&]unlock(=1)?(&|$)/.test(location.search);
  const $ = (s) => document.querySelector(s);
  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const STEP_NAMES = { brief: "Field briefing", map: "Layer map", scene: "Border scene", read: "Take readings" };
  const STOP_BY_ID = Object.fromEntries(STOPS.map((s) => [s.id, s]));
  const HOTSPOTS = [[16, 62], [40, 82], [72, 22], [84, 74]];
  const CAT_COLORS = ["#7FA7C9", "#E3B28A", "#9CC9A6", "#C4A6D6", "#E8D27C", "#D99A9A", "#9AD0CF", "#BFAE9A"];
  const SEA_WORDS = /^(Ocean|Sea|Lake)$/;
  const RANK_DEFAULT = [
    "Superimposed, drawn far away (Berlin 1884)",
    "Open (Schengen)",
    "Line over a shared oil field (Iraq and Kuwait)",
    "Geometric, where few people lived (49th parallel)",
    "Cultural consequent, drawn in a rush (India and Pakistan)",
    "Militarized and locked (Korean DMZ)",
    "Physical, antecedent (Andes)",
    "Internal lines that ignore people (Caucasus)"
  ];

  /* ---------------------------------------------------------------- state */
  function fresh() {
    const stops = {};
    STOPS.forEach((s) => (stops[s.id] = { terms: [], layers: [], faultSeen: false, mapAns: null, tags: {}, heard: [], read: {}, pressure: null, source: null, ev: [], because: "", think: "", done: false }));
    return {
      names: ["", ""], view: { s: "hub" }, stops, compare: {}, rank: RANK_DEFAULT.slice(), rule: "",
      sv: { n: 4, names: ["", "", "", "", ""], own: {}, cur: 0, borders: {}, strait: null, deals: [], pred: {}, sel: null },
      af: null, frq: { pair: "", although: "", claim: "", because1: "", because2: "" }
    };
  }
  let S = load() || fresh();
  let UI = { tut: null, help: false, svTool: "paint", confirmClear: false, term: null, layer: 0, fault: false, hex: null, flip: false, clue: 0, showHQ: false, svTab: "draw", svLayer: { lang: false, rel: false, res: true, old: false, out: true, sea: false }, confirmReset: false, copied: false };
  if (!S.tutSeen) UI.tut = 0;
  function load() { try { const s = JSON.parse(localStorage.getItem(KEY)); return s && s.stops ? s : null; } catch (e) { return null; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage off */ } }
  function go(view) { S.view = view; UI.term = null; UI.hex = null; UI.flip = false; UI.showHQ = false; UI.fault = false; UI.layer = 0; UI.clue = null; UI.pg = 0; UI.vtab = "v0"; UI.src = false; save(); render(); window.scrollTo(0, 0); }

  /* ---------------------------------------------------------------- images */
  window.imgFail = function (el) {
    const d = document.createElement("div");
    d.className = "ph";
    d.innerHTML = UNLOCK ? "<strong>MISSING ART</strong><span>" + esc(el.getAttribute("data-label") || "") + "</span><span>" + esc(el.getAttribute("src")) + "</span>" : "<span>" + esc((el.getAttribute("data-label") || "").replace(/^[^:]*:\s*/, "")) + "</span>";
    d.classList.add(UNLOCK ? "dev" : "soft");
    el.replaceWith(d);
  };
  const pic = (src, label, alt) => `<img src="${esc(src)}" alt="${esc(alt || "")}" data-label="${esc(label || "")}" onerror="imgFail(this)">`;

  /* ---------------------------------------------------------------- progress */
  const st = (id) => S.stops[id];
  const bidOk = (stop) => { const b = (st(stop.id).bid) || {}; return !stop.bid || (b.d === stop.bid.dispute && b.c != null && stop.bid.opts[b.c][1]); };
  const DISPUTE_KEY = { Definitional: "arguing over what the treaty or map words mean", Locational: "arguing over where the line goes and who owns the land", Operational: "arguing over how the border works, like who can cross", Allocational: "arguing over resources that cross the border, like oil or water", "No active dispute": "no fight over the line right now" };
  function idCard(stop, compact) {
    if (!stop.bid) return "";
    const b = stop.bid, disp = DISPUTES[b.dispute];
    return `<div class="idcard ${compact ? "compact" : ""}"><span class="kicker acc">Boundary ID · ${esc(stop.title)}</span>
      <div class="idtypes">${b.types.map((t) => `<span class="tchip"><small>${esc(t[0])}</small><b>${esc(t[1])}</b></span>`).join("")}<span class="idarrow" aria-hidden="true">→</span><span class="tchip disp"><small>Dispute</small><b>${esc(disp)}</b></span></div>
      <p>${esc(b.link)}</p></div>`;
  }
  function stepOk(stop, step) {
    const d = st(stop.id);
    if (step === "brief") return Object.keys(stop.terms).every((t) => d.terms.includes(t)) && stop.voices.every((v) => !v.more || (d.heard || []).includes(v.id)) && bidOk(stop);
    if (step === "map") return stop.map.layers.every((l) => d.layers.includes(l.key)) && !!d.faultSeen && d.mapAns != null;
    if (step === "scene") return stop.scene.clues.every((c, i) => d.tags[i]);
    if (step === "read") return readOk(stop);
    return true;
  }
  function tasks(stop, step) {
    const d = st(stop.id), T = [];
    if (step === "brief") { const n = Object.keys(stop.terms).length, k = Object.keys(stop.terms).filter((t) => d.terms.includes(t)).length; T.push([`Tap all ${n} blue terms (${k} of ${n})`, k === n]);
      const vv = stop.voices.filter((v) => v.more), h = vv.filter((v) => (d.heard || []).includes(v.id)).length;
      if (vv.length) T.push([`Hear more from each voice (${h} of ${vv.length})`, h === vv.length]);
      if (stop.bid) T.push(["Finish the Boundary ID (last page)", bidOk(stop)]); }
    if (step === "map") { const n = stop.map.layers.length, k = stop.map.layers.filter((l) => d.layers.includes(l.key)).length;
      T.push([`Look at every layer (${k} of ${n})`, k === n], ["Turn on Fault lines", !!d.faultSeen], ["Answer the map question", d.mapAns != null]); }
    if (step === "scene") { const k = Object.keys(d.tags).length; T.push([`Tag all 4 sensors (${k} of 4)`, k === 4]); }
    if (step === "read") { const n = stop.voices.length, k = stop.voices.filter((v) => d.read[v.id]).length;
      T.push([n > 1 ? `Rate each side (${k} of ${n})` : "Rate the surface", k === n], ["Pick the stored pressure", !!d.pressure], ["Pick the main source", !!d.source]);
      if (stop.scene) T.push([`Pick 2 sensors as evidence (${d.ev.length} of 2)`, d.ev.length === 2]);
      T.push(["Explain in a full sentence", d.because.trim().length >= 15, "because"]); }
    return T;
  }
  function taskbar(stop, step) {
    const T = tasks(stop, step);
    return `<div class="taskbar" role="status" aria-live="polite"><span class="kicker">Your tasks</span>${T.map((t) => `<span class="task ${t[1] ? "done" : ""}" ${t[2] ? 'id="task-' + t[2] + '"' : ""}><i aria-hidden="true">${t[1] ? "✓" : ""}</i>${esc(t[0])}</span>`).join("")}</div>`;
  }
  function readOk(stop) {
    const d = st(stop.id);
    const vs = stop.voices.every((v) => d.read[v.id]);
    const ev = stop.scene ? d.ev.length === 2 : true;
    return vs && d.pressure && d.source && ev && d.because.trim().length >= 15;
  }
  const isDone = (id) => st(id).done;
  const allStopsDone = () => UNLOCK || STOPS.every((s) => isDone(s.id));
  const matchupStops = (m) => STOPS.filter((s) => s.matchup === m);
  const nextStop = () => STOPS.find((s) => !isDone(s.id));
  const avgSurface = (stop) => { const v = Object.values(st(stop.id).read); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0; };
  const scaleLabel = (n) => (SCALE[Math.max(1, Math.min(5, Math.round(n))) - 1] || SCALE[0]).label;

  /* ---------------------------------------------------------------- hex geometry */
  function hexGeom(cols, rows, size) {
    const w = Math.sqrt(3) * size, pad = size + 2;
    const center = (c, r) => [pad + w * (c + 0.5 * (r & 1)), pad + size * 1.5 * r];
    const corners = (x, y) => Array.from({ length: 6 }, (_, i) => { const a = (Math.PI / 180) * (60 * i - 30); return [x + size * Math.cos(a), y + size * Math.sin(a)]; });
    const W = pad * 2 + w * (cols + 0.5), H = pad * 2 + size * 1.5 * (rows - 1);
    return { center, corners, W, H, size };
  }
  function neighbors(c, r) {
    const d = r & 1 ? [[1, 0], [1, -1], [0, -1], [-1, 0], [0, 1], [1, 1]] : [[1, 0], [0, -1], [-1, -1], [-1, 0], [-1, 1], [0, 1]];
    return d.map(([dc, dr]) => [c + dc, r + dr]);
  }
  function sharedEdge(g, a, b) {
    const [ax, ay] = g.center(a[0], a[1]), [bx, by] = g.center(b[0], b[1]);
    const cs = g.corners(ax, ay).map((p) => [p, (p[0] - bx) ** 2 + (p[1] - by) ** 2]).sort((x, y) => x[1] - y[1]);
    return [cs[0][0], cs[1][0]];
  }
  const pts = (arr) => arr.map((p) => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ");
  const line = (e, cls, extra) => `<line x1="${e[0][0].toFixed(1)}" y1="${e[0][1].toFixed(1)}" x2="${e[1][0].toFixed(1)}" y2="${e[1][1].toFixed(1)}" ${cls ? 'class="' + cls + '"' : ""} ${extra || ""}/>`;

  /* ---------------------------------------------------------------- stop map */
  function stopMapSVG(stop) {
    const m = stop.map, rows = m.grid.length, cols = m.grid[0].length;
    const g = hexGeom(cols, rows, 30);
    const layer = m.layers[UI.layer];
    const cats = [];
    const valueAt = (c, r) => {
      if (layer.grid) return layer.values[layer.grid[r][c]];
      return layer.values[m.grid[r][c]];
    };
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const v = valueAt(c, r); if (!SEA_WORDS.test(v) && !cats.includes(v)) cats.push(v); }
    const colorOf = (v) => (SEA_WORDS.test(v) ? "#CFE0EE" : v === "Other countries" ? "#E4E0D7" : CAT_COLORS[cats.filter((x) => x !== "Other countries").indexOf(v) % CAT_COLORS.length]);
    let hexes = "", borders = "", faults = "";
    const faultSet = new Set(m.faults.map(([a, b]) => [a, b].sort().join("|")));
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const code = m.grid[r][c];
      const [x, y] = g.center(c, r);
      hexes += `<polygon class="hex" points="${pts(g.corners(x, y))}" fill="${colorOf(valueAt(c, r))}" data-h="${c},${r}"/>`;
      neighbors(c, r).forEach(([nc, nr]) => {
        if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) return;
        if (nr < r || (nr === r && nc < c)) return;
        const code2 = m.grid[nr][nc];
        const A = m.regions[code], B = m.regions[code2];
        const e = sharedEdge(g, [c, r], [nc, nr]);
        if (A.country !== B.country && A.country !== "sea" && B.country !== "sea") borders += line(e, "", 'stroke="#1E2A2F" stroke-width="5" stroke-linecap="round"');
        if (UI.fault && faultSet.has([code, code2].sort().join("|"))) faults += line(e, "", 'stroke="#B4461A" stroke-width="9" stroke-linecap="round" stroke-opacity=".85"');
      });
    }
    const legend = cats.map((v) => `<span><i style="background:${colorOf(v)}"></i>${esc(v)}</span>`).join("");
    let info = "";
    if (UI.hex) {
      const [c, r] = UI.hex, reg = m.regions[m.grid[r][c]];
      info = `<div class="hexinfo"><b>${esc(reg.name)}</b><br>${esc(layer.name)}: ${esc(valueAt(c, r))}</div>`;
    }
    return {
      svg: `<div class="mapbox"><svg viewBox="0 0 ${g.W.toFixed(0)} ${g.H.toFixed(0)}" role="img" aria-label="Hex map of ${esc(stop.title)}, showing the ${esc(layer.name)} layer. Tap a hex for details.">${hexes}${borders}${faults}</svg>${info}</div>`,
      legend
    };
  }


  /* ---------------------------------------------------------------- GUIDE (coach bubble) */
  const warmDone = () => isDone("s0");
  const guideOn = () => S.view.s === "stop" && S.view.id === "s0" ? true : !!S.guide;
  function coachStep() {
    if (UI.tut != null || UI.help || UI.src) return null;
    const v = S.view.s;
    if (v === "hub") {
      if (!warmDone()) return { sel: ".hero [data-act=open]", text: "Start with the warm-up. The guide will walk you through every step." };
      if (!S.guideHint) return { sel: "[data-act=guide]", text: "Nice work on the warm-up! Want the guide on the other stops too? Turn it on or off here anytime.", ack: "guidehint" };
      if (S.guide) { const nx = nextStop(); return nx ? { sel: `.stopcard[data-id="${nx.id}"]`, text: "Your next stop is ready. Tap it to travel there." } : { sel: ".afterrow .btn:not([disabled])", text: "All stops are surveyed. Time to build your own borders." }; }
      return null;
    }
    if (!guideOn() || v !== "stop") return null;
    const stop = STOP_BY_ID[S.view.id], step = S.view.step, d = st(stop.id);
    const next = { sel: ".foot .btn.primary", text: "All tasks done. Tap here to go to the next step." };
    if (step === "brief") {
      const ns = stop.story.length, pg = Math.min(UI.pg || 0, ns + (stop.bid ? 1 : 0) - 1);
      if (stop.id === "s0" && pg === 0 && !UI.missionAck) return { sel: ".mission", text: "Start here. This is the question you should be able to answer by the end of the stop.", ack: "mission" };
      if (pg < ns && document.querySelector("button.term:not(.seen)")) return { sel: "button.term:not(.seen)", text: "Tap the blue word to see what it means." };
      if (pg < ns) return { sel: ".pager > button:last-child", text: pg === ns - 1 ? "Done reading. Tap here for the Boundary ID check." : "Tap Next (or the blurry paragraph) to read the next part." };
      if (stop.bid && !bidOk(stop)) return { sel: ".idq", text: "Match the dispute to the boundary type that caused it. If you miss, just try again." };
      const un = stop.voices.findIndex((x) => x.more && !(d.heard || []).includes(x.id));
      if (un >= 0) return UI.vtab === "v" + un && document.querySelector("[data-act=hear]") ? { sel: "[data-act=hear]", text: "Tap to hear more from this person." } : { sel: `[data-act=vtab][data-v="v${un}"]`, text: "Now meet the people who live here. Tap their name." };
      return next;
    }
    if (step === "map") {
      const L = stop.map.layers.find((l) => !d.layers.includes(l.key));
      if (L) return { sel: `[data-act=layer][data-i="${stop.map.layers.indexOf(L)}"]`, text: "Tap each layer to peel back the map. Notice what changes." };
      if (!d.faultSeen) return { sel: "[data-act=fault]", text: "Turn on Fault lines to see where stress builds." };
      if (d.mapAns == null) return { sel: ".mapside .card", text: "Use the map to answer this question." };
      return next;
    }
    if (step === "scene") {
      const un = stop.scene.clues.findIndex((c, i) => !d.tags[i]);
      if (un < 0) return next;
      if (UI.clue != null && !d.tags[UI.clue]) return { sel: ".cluepop .tagbtn", text: "Read about it. Does it hold the border steady, or add pressure?" };
      return { sel: `.hot[data-i="${un}"]`, text: "Tap a numbered sensor to look closer." };
    }
    if (step === "read") {
      if (UI.showHQ) return { sel: ".hq", text: "Compare your reading with Field HQ's. It's OK to disagree if your evidence backs you up." };
      if (!stop.voices.every((x) => d.read[x.id])) return { sel: ".readgrid fieldset:first-child", text: "How calm is life on each side? 1 means calm. 5 means war." };
      if (!d.pressure) return { sel: ".panel.clear.side fieldset", text: "Is stress building under the surface, even if it looks calm?" };
      if (!d.source) return { sel: ".readgrid fieldset:nth-child(2)", text: "What is the main cause of the stress?" };
      if (stop.scene && d.ev.length < 2) return { sel: ".readgrid fieldset:last-child", text: "Pick 2 sensors from the scene as your evidence." };
      if (d.because.trim().length < 15) return { sel: "#because", text: "Explain your readings in one full sentence." };
      return { sel: ".foot .btn.primary", text: "Tap to log your reading and see what Field HQ found." };
    }
    return null;
  }
  function placeCoach() {
    document.querySelectorAll(".coach").forEach((x) => x.remove());
    document.querySelectorAll(".coach-target").forEach((x) => x.classList.remove("coach-target"));
    const c = coachStep(); if (!c) return;
    const el = document.querySelector(c.sel); if (!el) return;
    el.classList.add("coach-target");
    try { el.scrollIntoView({ block: "nearest" }); } catch (e) { /* ok */ }
    const r = el.getBoundingClientRect(), b = document.createElement("div");
    const warm = S.view.s === "stop" && S.view.id === "s0";
    b.className = "coach"; b.setAttribute("role", "status");
    b.innerHTML = `<span class="kicker">🧭 Guide${warm ? " · warm-up" : ""}</span><p>${esc(c.text)}</p>${c.ack ? `<button type="button" class="btn sm primary" data-act="coachack" data-v="${c.ack}">Got it</button>` : ""}${!warm && S.view.s === "stop" ? `<button type="button" class="linkish" data-act="guide">Turn off the guide</button>` : ""}`;
    document.body.appendChild(b);
    const bw = b.offsetWidth, bh = b.offsetHeight, vw = innerWidth, vh = innerHeight;
    let top = r.bottom + 12, arrow = "up";
    if (top + bh > vh - 70) { top = r.top - bh - 12; arrow = "down"; }
    if (top < 8) { top = Math.min(vh - bh - 8, Math.max(8, r.top)); arrow = "side"; }
    let left = Math.min(vw - bw - 10, Math.max(10, r.left + r.width / 2 - bw / 2));
    if (arrow === "side") left = r.right + 14 + bw < vw ? r.right + 14 : Math.max(10, r.left - bw - 14);
    b.style.top = top + "px"; b.style.left = left + "px"; b.classList.add(arrow);
    b.style.setProperty("--ax", Math.max(16, Math.min(bw - 16, r.left + r.width / 2 - left)) + "px");
  }

  /* ---------------------------------------------------------------- shared chrome */
  function top(sub, right) {
    return `<header class="top"><div class="brand"><img src="img/icon_seismo.webp" alt="" width="30" height="30" style="align-self:center;filter:brightness(1.6)"><b>FAULT LINES</b><span>${esc(sub)}</span></div><div class="row" style="gap:18px">${warmDone() ? `<button type="button" class="helpbtn ${S.guide ? "on" : ""}" data-act="guide" aria-pressed="${!!S.guide}">🧭 Guide: ${S.guide ? "On" : "Off"}</button>` : ""}<button type="button" class="helpbtn" data-act="tut">▶ Tutorial</button><button type="button" class="helpbtn" data-act="help" aria-expanded="${UI.help}">? Readings key</button>${right || ""}</div></header>${UI.help ? helpPanel() : ""}${UI.tut != null ? tutPanel() : ""}`;
  }
  const TUT = [
    { img: "img/hub_hero.jpg", h: "Your mission", p: ["A brand-new continent needs borders. Your team is in charge of drawing them.", "Your goal: draw borders that can hold up for years without war."] },
    { img: "img/bg_s5_a.jpg", h: "First, learn from real borders", p: ["Start with a warm-up, then travel to 8 real borders, from the Andes to Korea.", "Each one shows a different reason a border stays calm or cracks."] },
    { steps: true, h: "Every stop has the same 4 steps", p: ["Do them in order. Each one unlocks the next."] },
    { trace: true, h: "Taking a reading", p: ["<b>Surface</b> is what you can see on the ground, from 1 (calm) to 5 (war).", "<b>Stored pressure</b> is stress hiding underneath. A border can look calm and still be ready to crack."] },
    { img: "img/event_01.jpg", h: "Then build, and test it", p: ["Rank the hazards, draw your continent's borders, and see how they handle aftershocks. Finish with one FRQ.", "Stuck? The task list at the top always shows what's left to do."] }
  ];
  function tutPanel() {
    const i = UI.tut, t = TUT[i], last = i === TUT.length - 1;
    const steps = `<ol class="tutsteps"><li><b>Briefing</b><span>Read the story and meet people on each side</span></li><li><b>Layer map</b><span>Find where the line cuts across land or people</span></li><li><b>Scene</b><span>Tag 4 clues as calm or pressure</span></li><li><b>Readings</b><span>Log your seismograph reading and explain it</span></li></ol>`;
    const art = t.steps ? steps : t.trace ? `<div class="paper">${trace(3.5)}</div>` : `<div class="tutart">${pic(t.img, t.h)}</div>`;
    return `<div class="overlay"><div class="helpcard tutcard" role="dialog" aria-modal="true" aria-labelledby="tuttitle" data-stop>
      <div class="row" style="justify-content:space-between"><span class="kicker">How this lab works · ${i + 1} of ${TUT.length}</span><button type="button" class="linkish" data-act="tutdone">Skip</button></div>
      ${art}<h2 id="tuttitle">${t.h}</h2>${t.p.map((x) => `<p>${x}</p>`).join("")}
      <div class="row" style="justify-content:space-between;margin-top:4px"><span class="dots" aria-hidden="true">${TUT.map((_, k) => `<i class="${k === i ? "on" : ""}"></i>`).join("")}</span>
      <div class="row">${i ? `<button type="button" class="btn" data-act="tutgo" data-i="${i - 1}">Back</button>` : ""}${last ? `<button type="button" class="btn primary" data-act="tutdone">Let's go</button>` : `<button type="button" class="btn primary" data-act="tutgo" data-i="${i + 1}">Next</button>`}</div></div>
    </div></div>`;
  }
  function helpPanel() {
    return `<div class="overlay" data-act="help"><div class="helpcard" role="dialog" aria-modal="true" aria-labelledby="helptitle" data-stop>
      <div class="row" style="justify-content:space-between"><h2 id="helptitle">Readings key</h2><button type="button" class="btn" data-act="help">Close</button></div>
      <p>Think of the land and the people as the ground under a border. A border that fits them sits on solid ground. A border that cuts across them builds stress, like an earthquake fault.</p>
      <h3>Surface reading: what is happening on the ground</h3><div class="keygrid">${SCALE.map((s) => `<b>${s.n} · ${s.label}</b><span>${esc(s.desc)}</span>`).join("")}</div>
      <h3>Stored pressure: stress under the surface</h3><div class="keygrid">${PRESSURE.map((p) => `<b>${esc(p.key)}</b><span>${esc(p.desc)}</span>`).join("")}</div>
      <h3>Pressure sources</h3><div class="keygrid">${SOURCES.map((x) => `<b>${esc(x.key)}</b><span>AMSCO term: ${esc(x.term)}</span>`).join("")}</div></div></div>`;
  }
  const hubLink = `<button type="button" class="linkish" data-act="hub">Back to the route</button>`;
  function teamLine() {
    const n = S.names.filter((x) => x.trim());
    return n.length ? `<span class="sub">Survey team: ${esc(n.join(" + "))}</span>` : "";
  }

  /* ---------------------------------------------------------------- HUB */
  function hub() {
    const nx = nextStop();
    const card = (s) => {
      const done = isDone(s.id), next = nx && nx.id === s.id;
      return `<button type="button" class="stopcard ${done ? "done" : ""} ${next ? "next" : ""}" data-act="open" data-id="${s.id}">
        <div class="thumb">${pic(s.bg.a, s.bgLabel.a)}</div>
        <div class="txt"><strong>${s.num ? s.num + ". " : ""}${esc(s.title)}</strong><span class="small">${esc(s.place)}</span>
        ${done ? '<span class="tag">SURVEYED</span>' : next ? '<span class="tag acc">NEXT</span>' : ""}</div></button>`;
    };
    const col = (m) => {
      const ss = matchupStops(m);
      const canCompare = MATCHUPS[m].compare && ss.every((s) => isDone(s.id));
      const cmpDone = (S.compare[m] || "").trim().length > 15;
      return `<div class="stack" style="gap:10px"><span class="kicker">${esc(MATCHUPS[m].title)}</span>${ss.map(card).join("")}
        ${MATCHUPS[m].compare ? `<button type="button" class="btn ${canCompare && !cmpDone ? "primary" : ""}" data-act="compare" data-m="${m}" ${canCompare || UNLOCK ? "" : "disabled"}>${cmpDone ? "Compare ✓" : "Compare " + m}</button>` : ""}</div>`;
    };
    const unlocked = allStopsDone();
    const done = STOPS.filter((s) => isDone(s.id)).length;
    return `${top("Boundary Survey · AP Human Geography 4.4 and 4.5", teamLine())}
    <section class="hero">
      <div class="stack" style="justify-content:center;gap:14px">
        
        <h1 style="font-size:42px">Where do borders build pressure?</h1>
        <p style="font-size:18px;max-width:520px">A new continent needs borders. First, travel back in time to 8 real borders. At each one, take readings to learn what makes a border stay calm or crack.</p>
        <div class="namegrid">
          <label class="stack" style="gap:4px;font-size:14px">Partner A<input type="text" data-bind="names.0" value="${esc(S.names[0])}" autocomplete="off"></label>
          <label class="stack" style="gap:4px;font-size:14px">Partner B<input type="text" data-bind="names.1" value="${esc(S.names[1])}" autocomplete="off"></label>
        </div>
        <div class="row">${nx ? `<button type="button" class="btn primary" data-act="open" data-id="${nx.id}">${done ? "Continue: " : "Start: "}${esc(nx.title)}</button>` : `<button type="button" class="btn primary" data-act="hazard">Open the hazard map</button>`}
        <button type="button" class="btn" data-act="tut">Watch the tutorial</button></div>
      </div>
      <section class="whylab" aria-label="Why this lab">
      <div><span class="kicker">Why this lab</span><b>Borders are a big part of Unit 4</b> (AMSCO 4.4 and 4.5). This lab turns the terms into real places.</div>
      <div><span class="kicker">What you'll figure out</span><b>Why some borders stay calm</b> while others crack, sometimes decades later.</div>
      <div><span class="kicker">What you'll make</span><b>Borders for a new continent,</b> tested by aftershocks and defended in one FRQ.</div>
    </section>
      <div class="heroart" aria-hidden="true">${pic("img/hub_hero.jpg", "Hero illustration")}</div>
    </section>
    
    <section class="stack" style="padding:0 28px 28px;gap:14px">
      <div class="row" style="justify-content:space-between"><h2>Your route: warm-up + 4 matchups</h2>
        <span class="small" style="font-family:var(--mono)">${done} of ${STOPS.length} surveyed</span></div>
      <div class="route">${["W", "A", "B", "C", "D"].map(col).join("")}</div>
      <div class="afterrow"><h2>After the stops</h2>
        <button type="button" class="btn" data-act="hazard" ${unlocked ? "" : "disabled"}>Hazard map</button>
        <button type="button" class="btn" data-act="survey" ${unlocked ? "" : "disabled"}>Survey the new continent</button>
        <button type="button" class="btn" data-act="after" ${unlocked && S.af ? "" : "disabled"}>Aftershocks</button>
        <button type="button" class="btn" data-act="exit" ${unlocked && S.af && S.af.i >= S.af.deck.length ? "" : "disabled"}>Exit FRQ</button>
        <button type="button" class="btn" data-act="report">Report</button>
      ${unlocked ? "" : '<span class="small">These open after all 9 stops.</span>'}</div>
    </section>`;
  }
  function howto() {
    return `<div class="card ink" style="max-width:560px"><strong>At every stop you take three readings</strong>
      <span><b>Surface reading (1 to 5):</b> what is happening on the ground, for each side. ${SCALE.map((s) => s.n + " " + s.label).join(" · ")}.</span>
      <span><b>Stored pressure:</b> ${PRESSURE.map((p) => p.key).join(" · ")}. A locked fault is quiet only because it is held shut.</span>
      <span><b>Main pressure source:</b> ${SOURCES.map((s) => s.key).join(" · ")}.</span>
      <span class="small">The big idea: the land and the people are like the ground under a border. A border that fits them sits on solid ground. A border that cuts across them builds stress, like an earthquake fault.</span></div>`;
  }

  /* ---------------------------------------------------------------- STOP */
  function stopScreen() {
    const stop = STOP_BY_ID[S.view.id];
    const step = S.view.step;
    const idx = stop.steps.indexOf(step);
    let firstOpen = stop.steps.findIndex((s) => !stepOk(stop, s));
    if (firstOpen < 0) firstOpen = stop.steps.length - 1;
    const nav = `<nav class="steps" aria-label="Steps at this stop">${stop.steps.map((s, i) =>
      `<button type="button" class="${s === step ? "on" : ""}" data-act="step" data-step="${s}" ${i <= firstOpen || UNLOCK || isDone(stop.id) ? "" : "disabled"}>${i + 1} · ${STEP_NAMES[s]}${stepOk(stop, s) && s !== step ? " ✓" : ""}</button>`).join("")}</nav>`;
    const sub = stop.num ? `Matchup ${stop.matchup} · Stop ${stop.num} of 8 · ${stop.title}, ${stop.place}` : `Warm-up · ${stop.title}, ${stop.place}`;
    let body = "", hint = "", ok = stepOk(stop, step);
    if (step === "brief") { body = briefStep(stop); hint = "Tap every term and hear every voice"; }
    if (step === "map") { body = mapStep(stop); hint = "Try every layer, then answer the map question"; }
    if (step === "scene") { body = sceneStep(stop); hint = "Tag all 4 sensors to continue"; }
    if (step === "read") { body = readStep(stop); hint = UI.showHQ ? "Reading logged" : "Fill in every reading, then log it"; }
    const prev = idx > 0 ? `<button type="button" class="btn" data-act="step" data-step="${stop.steps[idx - 1]}">Back</button>` : `<button type="button" class="btn" data-act="hub">Route</button>`;
    let next;
    if (step !== "read") next = `<button type="button" class="btn primary" data-act="step" data-step="${stop.steps[idx + 1]}" ${ok || UNLOCK ? "" : "disabled"}>Next: ${STEP_NAMES[stop.steps[idx + 1]]}</button>`;
    else if (!UI.showHQ) next = `<button type="button" class="btn primary" data-act="log" ${ok || UNLOCK ? "" : "disabled"}>Log reading</button>`;
    else next = `<button type="button" class="btn primary" data-act="afterlog">${afterLogLabel(stop)}</button>`;
    const left = tasks(stop, step).filter((t) => !t[1]).length;
    const status = UI.showHQ ? "Reading logged. Nice work." : left ? `${left} task${left > 1 ? "s" : ""} left` : "All tasks done. Go on!";
    return `${top(sub, hubLink)}<div class="stepbar">${nav}${UI.showHQ ? "" : taskbar(stop, step)}</div>${body}<footer class="foot">${prev}<span class="hint ${left ? "" : "ready"}">${status}</span>${next}</footer>`;
  }
  function afterLogLabel(stop) {
    const ms = matchupStops(stop.matchup);
    if (MATCHUPS[stop.matchup].compare && ms.every((s) => isDone(s.id)) && !(S.compare[stop.matchup] || "").trim()) return "Compare the matchup";
    const n = nextStop();
    return n ? "Next stop: " + n.title : "Open the hazard map";
  }
  function bg(src, label) { return `<div class="bg">${pic(src, label)}</div>`; }
  function storyHTML(stop) {
    const d = st(stop.id);
    const pg = Math.min(UI.pg || 0, stop.story.length - 1);
    const termBtn = (live) => (m0, term, shown) => live
      ? `<button type="button" class="term ${d.terms.includes(term) ? "seen" : ""} ${UI.term === term ? "open" : ""}" aria-expanded="${UI.term === term}" data-act="term" data-term="${esc(term)}">${esc(shown || term)}</button>`
      : `<span class="term">${esc(shown || term)}</span>`;
    return stop.story.map((p, k) => {
      if (k > pg) {
        const nextUp = k === pg + 1;
        return `<p class="blur ${nextUp ? "nextup" : ""}" aria-hidden="true" ${nextUp ? `data-act="pg" data-i="${k}" title="Tap to read the next part"` : ""}>${esc(p).replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, termBtn(false))}</p>`;
      }
      return `<p class="${k === pg ? "cur" : "read"}">${esc(p).replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, termBtn(true))}</p>`
        + (UI.term && (p.includes("[[" + UI.term + "]]") || p.includes("[[" + UI.term + "|")) ? `<div class="defbox" role="status"><b>${esc(UI.term)}</b>${esc(stop.terms[UI.term])}</div>` : "");
    }).join("");
  }
  function briefStep(stop) {
    const d = st(stop.id), ns = stop.story.length, n = ns + (stop.bid ? 1 : 0), pg = Math.min(UI.pg || 0, n - 1), onID = pg === ns;
    const heard = (v) => !v.more || (d.heard || []).includes(v.id);
    const termsOn = (p) => (p.match(/\[\[([^\]|]+)/g) || []).map((x) => x.slice(2));
    const pageDone = (p) => termsOn(p).every((t) => d.terms.includes(t));
    const tabs = stop.voices.map((v, i) => [`v${i}`, v.name + (heard(v) ? " ✓" : "")]).concat([["facts", "Key numbers"]]).concat(bidOk(stop) && stop.bid ? [["bid", "Boundary ID"]] : []);
    const tab = tabs.some((t) => t[0] === UI.vtab) ? UI.vtab : "v0";
    let panel;
    if (tab === "bid") panel = idCard(stop);
    else if (tab === "facts") panel = `<div class="facts">${stop.facts.map((f) => `<div class="fact"><b>${esc(f[0])}</b><span>${esc(f[1])}</span></div>`).join("")}</div>`;
    else {
      const v = stop.voices[+tab.slice(1)];
      panel = `<div class="voice"><div class="pic">${pic(v.img, (v.noVoice ? "Empty bench facing a fence" : v.name + " portrait"))}</div>
      <div class="stack" style="gap:6px;min-width:0"><strong>${esc(v.name)}${v.age ? ", " + v.age : ""} · ${esc(v.side)}</strong><span class="small">${esc(v.where)}${v.noVoice ? "" : " (made-up character based on real stories)"}</span><q>${esc(v.quote)}</q>
      ${v.more ? (heard(v) ? `<div class="more">${v.more.map((l) => `<q>${esc(l)}</q>`).join("")}</div>` : `<button type="button" class="btn sm hear" data-act="hear" data-v="${v.id}">${v.noVoice ? "Read the station note" : "Hear more from " + esc(v.name)}</button>`) : ""}</div></div>`;
    }
    const pager = `<div class="pager"><button type="button" class="btn sm" data-act="pg" data-i="${pg - 1}" ${pg ? "" : "disabled"}>‹ Back</button>
      <span class="dots" aria-label="Part ${pg + 1} of ${n}">${stop.story.map((p, k) => `<button type="button" class="dot ${k === pg ? "on" : ""} ${pageDone(p) ? "" : "todo"}" data-act="pg" data-i="${k}" aria-label="Part ${k + 1}${pageDone(p) ? "" : ", has terms to tap"}"></button>`).join("")}${stop.bid ? `<button type="button" class="dot idot ${onID ? "on" : ""} ${bidOk(stop) ? "" : "todo"}" data-act="pg" data-i="${ns}" aria-label="Boundary ID">ID</button>` : ""}</span>
      <button type="button" class="btn sm ${pg < n - 1 ? "primary" : ""}" data-act="pg" data-i="${pg + 1}" ${pg < n - 1 ? "" : "disabled"}>${pg === ns - 1 && stop.bid ? "Boundary ID ›" : "Next ›"}</button></div>`;
    let idPage = "";
    if (onID) {
      const b = stop.bid, a = d.bid || {}, dOk = a.d === b.dispute, cOk = a.c != null && b.opts[a.c][1];
      idPage = bidOk(stop) ? `<p style="font-size:16px"><b>✓ Matched.</b> Here is this stop's Boundary ID. You can find it again in the tabs on the right.</p>${idCard(stop)}`
        : `<p style="font-size:16px">Connect the dispute to the boundary type that caused it.</p>
        <div class="idq"><b>1. What kind of dispute does this stop show?</b><div class="row" style="gap:6px">${DISPUTES.map((x, i) => `<button type="button" class="chip sm ${a.d === i ? (dOk ? "right" : "wrong") : ""}" aria-pressed="${a.d === i}" data-act="bidd" data-i="${i}">${esc(x)}</button>`).join("")}</div>
        ${a.d != null ? `<span class="why"><b>${dOk ? "Correct." : "Not quite. Try again."}</b> ${esc(DISPUTES[a.d])} means ${esc(DISPUTE_KEY[DISPUTES[a.d]])}.</span>` : `<span class="small">Definitional = what the words mean · Locational = where the line goes · Operational = how it works · Allocational = who gets the resources</span>`}</div>
        <div class="idq"><b>2. ${esc(b.q)}</b>${b.opts.map((o, i) => `<label class="opt ${a.c === i ? (o[1] ? "right" : "wrong") : ""}"><input type="radio" name="bidc" data-act="bidc" data-i="${i}" ${a.c === i ? "checked" : ""}> ${esc(o[0])}</label>`).join("")}
        ${a.c != null && !cOk ? `<span class="why"><b>Not quite. Try again.</b> Look back at the blue terms in the story.</span>` : ""}</div>`;
    }
    return `<main class="main">${bg(stop.bg.a, "Background A (day): " + stop.bgLabel.a)}
      <section class="panel grow stack brief"><div class="mission"><b>Your mission at this stop</b>Be ready to answer: ${esc(stop.think)}</div><h1>${esc(stop.heading)}</h1>
        ${onID ? `<div class="stack idpage">${idPage}</div>` : `<div class="story">${storyHTML(stop)}</div>`}${pager}</section>
      <aside class="panel side stack voices"><div class="tabs" role="tablist">${tabs.map((t) => `<button type="button" role="tab" aria-selected="${t[0] === tab}" class="${t[0] === tab ? "on" : ""}" data-act="vtab" data-v="${t[0]}">${esc(t[1])}</button>`).join("")}</div>${panel}</aside>
    </main>`;
  }
  function mapStep(stop) {
    const d = st(stop.id), m = stop.map, layer = m.layers[UI.layer];
    const { svg, legend } = stopMapSVG(stop);
    const chips = m.layers.map((l, i) => `<button type="button" class="chip ${i === UI.layer ? "on" : ""}" aria-pressed="${i === UI.layer}" data-act="layer" data-i="${i}">${esc(l.name)}${d.layers.includes(l.key) ? " ✓" : ""}</button>`).join("")
      + `<button type="button" class="chip fault ${UI.fault ? "on" : ""}" aria-pressed="${UI.fault}" data-act="fault">Fault lines</button>`;
    const src = stop.source;
    const sourceCard = `<button type="button" class="btn sm srcbtn" data-act="srcopen" title="${esc(src.title)}">📜 Read the source</button>`
      + (UI.src ? `<div class="overlay"><div class="helpcard" role="dialog" aria-modal="true" aria-labelledby="srctitle" data-stop>
        <div class="row" style="justify-content:space-between;flex-wrap:nowrap"><h2 id="srctitle">${esc(src.title)}</h2><button type="button" class="btn" data-act="srcopen">Close</button></div>
        <div class="srcbody"><div class="art">${pic(src.img, "Source document")}</div><div class="stack"><p style="font-size:17px">${esc(src.excerpt)}</p>
        <span><b>Who made it:</b> ${esc(src.who)}</span><span><b>When:</b> ${esc(src.when)}</span><span><b>Why:</b> ${esc(src.why)}</span></div></div></div></div>` : "");
    const _old = !UI.flip
      ? `<div class="card ink"><span class="kicker acc">Core sample · read the source</span><div class="art">${pic(src.img, "Source document")}</div>
         <strong>${esc(src.title)}</strong><span style="font-size:15px;line-height:1.45">${esc(src.excerpt)}</span>
         <button type="button" class="btn" data-act="flip">Drill down: who, when, why</button></div>`
      : `<div class="card ink"><span class="kicker acc">Behind the source</span><span><b>Who:</b> ${esc(src.who)}</span><span><b>When:</b> ${esc(src.when)}</span><span><b>Why:</b> ${esc(src.why)}</span>
         <button type="button" class="btn" data-act="flip">Back to the source</button></div>`;
    const q = m.question;
    const opts = q.opts.map((o, i) => {
      let cls = "";
      if (d.mapAns != null) { if (o[1]) cls = "right"; else if (d.mapAns === i) cls = "wrong"; }
      return `<label class="opt ${cls}"><input type="radio" name="mq" data-act="mapans" data-i="${i}" ${d.mapAns === i ? "checked" : ""}> ${esc(o[0])}</label>`;
    }).join("");
    const answered = d.mapAns != null ? `<span class="why"><b>${q.opts[d.mapAns][1] ? "Correct." : "Not quite."}</b> ${esc(q.why)}</span>` : "";
    return `<main class="main">${bg(stop.bg.b, "Background B (aerial): " + stop.bgLabel.b)}
      <section class="panel grow stack mappanel"><div class="row" style="justify-content:space-between;flex-wrap:nowrap;gap:8px"><div class="row" role="group" aria-label="Map layers" style="gap:6px">${chips}</div>${sourceCard}</div>
        <div class="mapfit">${svg}</div>
      </section>
      <aside class="panel side stack mapside"><span class="kicker">Map key · tap any hexagon to see what is there</span><div class="legend">${legend}<span><i style="background:#1E2A2F"></i>Border</span>${UI.fault ? '<span><i style="background:#B4461A"></i>Fault line</span>' : ""}</div>
        ${UI.fault ? `<p class="small" style="font-size:14px"><b>Fault lines:</b> ${esc(m.faultNote)}</p>` : ""}
        <div class="card"><strong style="font-size:15px;line-height:1.35">${esc(q.q)}</strong><div class="stack" style="gap:6px">${opts}</div>${answered}</div></aside>
    </main>`;
  }
  function sceneStep(stop) {
    const d = st(stop.id), sc = stop.scene, cur = UI.clue;
    const hots = sc.clues.map((c, i) => `<button type="button" class="hot ${cur === i ? "cur" : d.tags[i] ? "done" : ""}" style="left:${HOTSPOTS[i][0]}%;top:${HOTSPOTS[i][1]}%" aria-label="Sensor ${i + 1}: ${esc(c.label)}" aria-expanded="${cur === i}" data-act="clue" data-i="${i}">${d.tags[i] && cur !== i ? "✓" : i + 1}</button>`).join("");
    const fbFor = (c, t) => { const agree = c.expect === "x" || c.expect === t; return `<span class="why"><b>${agree ? "Field HQ agrees." : "Field HQ read it differently."}</b> ${esc(c.why)}</span>`; };
    let pop = "";
    if (cur != null && sc.clues[cur]) {
      const c = sc.clues[cur], t = d.tags[cur], [x, y] = HOTSPOTS[cur];
      const hpos = x < 50 ? `left:calc(${x}% + 34px)` : `right:calc(${100 - x}% + 34px)`;
      const vpos = y < 50 ? `top:max(8px, calc(${y}% - 60px))` : `bottom:max(8px, calc(${100 - y}% - 60px))`;
      pop = `<div class="cluepop" role="dialog" aria-labelledby="cluetitle" style="${hpos};${vpos}">
        <button type="button" class="x" data-act="clueclose" aria-label="Close">×</button>
        <div class="cluehead"><div class="big">${pic(c.img, "Clue " + (cur + 1))}</div><div class="stack" style="gap:2px"><span class="kicker">Sensor ${cur + 1} of 4</span><h3 id="cluetitle">${esc(c.label)}</h3></div></div>
        <p>${esc(c.info || "")}</p>
        <span class="small"><b>Your call:</b> does this hold the border steady, or add pressure?</span>
        <div class="row" style="flex-wrap:nowrap"><button type="button" class="tagbtn ${t === "s" ? "on" : ""}" aria-pressed="${t === "s"}" data-act="tag" data-i="${cur}" data-v="s">Stabilizing</button><button type="button" class="tagbtn p ${t === "p" ? "on" : ""}" aria-pressed="${t === "p"}" data-act="tag" data-i="${cur}" data-v="p">Adds pressure</button></div>
        ${t ? fbFor(c, t) + (Object.keys(d.tags).length < 4 ? `<button type="button" class="btn sm" data-act="clue" data-i="${sc.clues.findIndex((_, k) => !d.tags[k])}">Next sensor</button>` : "") : ""}
      </div>`;
    }
    const log = sc.clues.map((c, i) => {
      const t = d.tags[i];
      return `<button type="button" class="sensor ${cur === i ? "cur" : ""}" data-act="clue" data-i="${i}"><div class="thumb">${pic(c.img, "Clue " + (i + 1))}</div>
        <span class="stack" style="gap:4px;text-align:left"><strong style="font-size:15px">${i + 1} · ${esc(c.label)}</strong>
        ${t ? `<span class="tagged ${t}">${t === "s" ? "Stabilizing" : "Adds pressure"}</span>` : '<span class="small">Not tagged yet. Tap to inspect.</span>'}</span></button>`;
    }).join("");
    const done = Object.keys(d.tags).length;
    return `<main class="main plain">
      <section class="grow stack" style="min-width:0"><h1>Place your sensors</h1><p class="small" style="font-size:16px">Tap a numbered sensor to inspect it. Read about it, then decide: does it hold the border steady, or add pressure?</p>
        <div class="scenewrap"><div class="scene">${pic(sc.img, "Border scene: " + sc.label)}${hots}${pop}</div></div></section>
      <aside class="side stack" style="min-width:0"><span class="kicker">Sensor log · ${done} of 4 tagged</span>${log}</aside>
    </main>`;
  }
  function trace(level) {
    const amp = [4, 12, 22, 34, 48][Math.max(0, Math.min(4, Math.round(level) - 1))] || 0;
    let p = [], x = 0, seed = 7;
    const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    while (x <= 420) { const burst = (x % 90) > 30 && (x % 90) < 70; p.push(x + "," + (75 + (burst ? (rnd() - 0.5) * 2 * amp : (rnd() - 0.5) * 3)).toFixed(1)); x += 6; }
    return `<svg viewBox="0 0 420 150" width="100%" role="img" aria-label="Seismograph trace for an average surface reading of ${level ? level.toFixed(1) : "none yet"}"><defs><pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0 H0 V20" fill="none" stroke="#E2D9C4" stroke-width="1"/></pattern></defs><rect width="420" height="150" fill="url(#grid)"/><polyline class="trace" fill="none" stroke="#B4461A" stroke-width="2.5" points="${p.join(" ")}"/></svg>`;
  }
  function readStep(stop) {
    const d = st(stop.id), avg = avgSurface(stop);
    const groups = stop.voices.map((v) => `<div class="row"><span style="width:170px;font-size:15px">${esc(v.name)}${v.noVoice ? " (no voice)" : ""}</span>
      <div class="row" role="radiogroup" aria-label="${esc(v.name)} surface reading" style="gap:6px">${SCALE.map((s) => `<button type="button" class="num lab ${d.read[v.id] === s.n ? "on" : ""}" aria-pressed="${d.read[v.id] === s.n}" aria-label="${s.n}, ${s.label}" data-act="rd" data-v="${v.id}" data-n="${s.n}"><b>${s.n}</b><small>${s.label}</small></button>`).join("")}</div></div>`).join("");
    const press = PRESSURE.map((p) => `<button type="button" class="chip ${d.pressure === p.key ? "on" : ""}" aria-pressed="${d.pressure === p.key}" title="${esc(p.desc)}" data-act="press" data-v="${esc(p.key)}">${esc(p.key)}</button>`).join("");
    const srcs = SOURCES.map((s) => `<button type="button" class="chip acc ${d.source === s.key ? "on" : ""}" aria-pressed="${d.source === s.key}" data-act="src" data-v="${esc(s.key)}">${esc(s.key)}</button>`).join("");
    const ev = stop.scene ? `<div class="row" style="gap:14px;font-size:14px">${stop.scene.clues.map((c, i) => `<label class="row" style="gap:6px"><input type="checkbox" data-act="ev" data-i="${i}" ${d.ev.includes(i) ? "checked" : ""} ${!d.ev.includes(i) && d.ev.length >= 2 ? "disabled" : ""}> ${i + 1} · ${esc(c.label)}</label>`).join("")}</div>` : "";
    const hq = UI.showHQ ? hqPanel(stop) : "";
    return `<main class="main">${bg(stop.bg.c, "Background C (dusk): " + stop.bgLabel.c)}
      <section class="panel clear side stack" style="flex:1 1 400px">
        <div class="seis"><h1 style="color:#fff;font-size:24px">Read the seismograph</h1><div class="row" style="justify-content:space-between;font-family:var(--mono);font-size:12px;color:var(--line2)"><span>STATION: ${esc(stop.title.toUpperCase())}</span><span>LIVE TRACE</span></div>
          <div class="paper">${trace(avg)}</div>
          <div class="meter"><div><span>SURFACE (AVERAGE)</span><b>${avg ? avg.toFixed(1) + " · " + scaleLabel(avg) : "–"}</b></div><div><span>STORED PRESSURE</span><b>${esc(d.pressure || "–")}</b></div></div></div>
        <fieldset><legend>2. Stored pressure along the line</legend><div class="row">${press}</div>${d.pressure ? `<span class="small">${esc((PRESSURE.find((p) => p.key === d.pressure) || {}).desc)}</span>` : ""}</fieldset>
        </section>
      ${UI.showHQ ? `<section class="grow stack" style="position:relative;z-index:1;min-width:0">${hq}</section>` : `<section class="grow readgrid" style="position:relative;z-index:1;min-width:0">
        <fieldset><legend>1. Surface reading for each side</legend>${groups}</fieldset>
        <fieldset><legend>3. Main pressure source</legend><div class="row">${srcs}</div></fieldset>
        <fieldset><legend>4. ${stop.scene ? "Evidence: pick 2 sensors, then explain" : "Explain your readings"}</legend>${ev}
          <label for="because" class="small">Because...</label><textarea id="because" rows="2" data-bind="stops.${stop.id}.because">${esc(d.because)}</textarea></fieldset>
      </section>`}
    </main>`;
  }
  function hqPanel(stop) {
    const d = st(stop.id), hq = stop.hq;
    return `<div class="hq" role="status"><span class="kicker acc">Field HQ reading</span>
      <span><b>Surface:</b> ${hq.surface} · ${scaleLabel(hq.surface)} &nbsp; <b>Pressure:</b> ${esc(hq.pressure)} &nbsp; <b>Source:</b> ${esc(hq.source)}</span>
      <span class="small">${esc(hq.note)}</span>
      <span style="font-size:14px">Yours: ${avgSurface(stop).toFixed(1)} · ${esc(d.pressure)} · ${esc(d.source)}. Disagreeing with HQ is fine if your evidence supports it.</span>
      ${idCard(stop, true)}
      <label class="small" for="think"><b>Think:</b> ${esc(stop.think)}</label><textarea id="think" rows="2" data-bind="stops.${stop.id}.think">${esc(d.think)}</textarea></div>`;
  }

  /* ---------------------------------------------------------------- COMPARE */
  function compareScreen() {
    const m = S.view.m, ms = matchupStops(m);
    const card = (s) => { const d = st(s.id); return `<div class="card ink"><span class="kicker">${s.num}. ${esc(s.title)}</span>
      <span><b>Surface:</b> ${avgSurface(s).toFixed(1)} · ${scaleLabel(avgSurface(s))}</span><span><b>Pressure:</b> ${esc(d.pressure || "–")}</span><span><b>Source:</b> ${esc(d.source || "–")}</span>
      <span class="small">${esc(d.because)}</span></div>`; };
    return `${top("Compare · " + MATCHUPS[m].title, hubLink)}<main class="main plain"><section class="grow stack"><h1>Compare the matchup</h1>
      <div class="row" style="align-items:stretch">${ms.map((s) => `<div style="flex:1 1 280px">${card(s)}</div>`).join("")}</div>
      <label for="cmp" style="font-size:17px;font-weight:700;line-height:1.4">${esc(MATCHUPS[m].compare)}</label>
      <textarea id="cmp" rows="5" data-bind="compare.${m}">${esc(S.compare[m] || "")}</textarea></section></main>
      <footer class="foot"><button type="button" class="btn" data-act="hub">Route</button><span class="hint">Write at least two sentences</span><button type="button" class="btn primary" data-act="cmpdone">${nextStop() ? "Next stop" : "Open the hazard map"}</button></footer>`;
  }

  /* ---------------------------------------------------------------- HAZARD */
  const SURF_COLORS = ["#2563A8", "#5E8CC4", "#D98A4E", "#C4632B", "#9E3812"];
  function hazard() {
    const bars = STOPS.map((s) => { const a = avgSurface(s); return `<span style="font-size:15px">${s.num ? s.num + " · " : ""}${esc(s.short)}${s.bid ? `<small class="bidmini">${esc(s.bid.types[0][1])} → ${esc(DISPUTES[s.bid.dispute])}</small>` : ""}</span>
      <div class="bar"><div style="width:${(a / 5) * 100}%;background:${SURF_COLORS[Math.max(0, Math.round(a) - 1)]}"></div></div><span style="font-size:14px;${/High|Locked/.test(st(s.id).pressure || "") ? "font-weight:700" : ""}">${esc(st(s.id).pressure || "–")}</span>`; }).join("");
    const rank = S.rank.map((r, i) => `<div class="rankitem"><span>${esc(r)}</span><button type="button" aria-label="Move up" data-act="rank" data-i="${i}" data-d="-1" ${i === 0 ? "disabled" : ""}>↑</button><button type="button" aria-label="Move down" data-act="rank" data-i="${i}" data-d="1" ${i === S.rank.length - 1 ? "disabled" : ""}>↓</button></div>`).join("");
    return `${top("Wrap-up · Hazard map", hubLink)}<main class="main plain">
      <section class="grow stack"><h1>Your hazard map</h1><p class="small" style="font-size:16px">Every reading you took, in one place.</p>
        <div class="bars"><span class="kicker">Stop</span><span class="kicker">Surface reading (1 to 5)</span><span class="kicker">Pressure</span>${bars}</div>
        <div class="card ink"><label for="rule" style="font-weight:700">Your rule for the new continent: “Borders hold best when...”</label><textarea id="rule" rows="2" data-bind="rule">${esc(S.rule)}</textarea></div></section>
      <aside class="side stack rankcol"><h2>Rank the boundary types</h2><p class="small" style="font-size:15px">Put the most stable at the top and the highest risk at the bottom. Use your readings as evidence.</p>
        <span class="kicker" style="color:var(--blue)">Stable ground</span><div class="stack" style="gap:6px">${rank}</div><span class="kicker acc">High risk</span></aside>
    </main><footer class="foot"><button type="button" class="btn" data-act="hub">Route</button><span class="hint"></span><button type="button" class="btn primary" data-act="survey">Survey the new continent</button></footer>`;
  }

  /* ---------------------------------------------------------------- CONTINENT */
  const CT = CONTINENT.terrain, CR = CT.length, CC = CT[0].length;
  const isLand = (c, r) => r >= 0 && r < CR && c >= 0 && c < CC && CT[r][c] !== ".";
  const isSea = (c, r) => r >= 0 && r < CR && c >= 0 && c < CC && CT[r][c] === ".";
  const k = (c, r) => c + "," + r;
  const landHexes = []; for (let r = 0; r < CR; r++) for (let c = 0; c < CC; c++) if (isLand(c, r)) landHexes.push([c, r]);
  const has = (list, c, r) => list.some((p) => p[0] === c && p[1] === r);
  const sName = (i) => (S.sv.names[i] || "").trim() || "State " + (i + 1);
  const pairKey = (a, b) => (a < b ? a + "-" + b : b + "-" + a);
  const pairName = (pk) => pk === "sea" ? "Sea zones" : pk.split("-").map((i) => sName(+i)).join(" / ");

  function analyze() {
    const own = S.sv.own, pairs = {};
    landHexes.forEach(([c, r]) => {
      const a = own[k(c, r)]; if (a == null) return;
      neighbors(c, r).forEach(([nc, nr]) => {
        if (!isLand(nc, nr)) return; const b = own[k(nc, nr)]; if (b == null || b === a) return;
        if (nr < r || (nr === r && nc < c)) return;
        const pk = pairKey(a, b); (pairs[pk] = pairs[pk] || []).push([[c, r], [nc, nr]]);
      });
    });
    const states = [...new Set(Object.values(own))].sort();
    const coast = {}, comps = {};
    states.forEach((s) => {
      coast[s] = landHexes.some(([c, r]) => own[k(c, r)] === s && neighbors(c, r).some(([nc, nr]) => isSea(nc, nr) || nr < 0 || nr >= CR || nc < 0 || nc >= CC));
      const mine = landHexes.filter(([c, r]) => own[k(c, r)] === s && CT[r][c] !== "I"), seen = new Set(); let n = 0;
      mine.forEach(([c, r]) => { if (seen.has(k(c, r))) return; n++; const q = [[c, r]]; seen.add(k(c, r));
        while (q.length) { const [x, y] = q.pop(); neighbors(x, y).forEach(([a, b]) => { if (isLand(a, b) && CT[b][a] !== "I" && own[k(a, b)] === s && !seen.has(k(a, b))) { seen.add(k(a, b)); q.push([a, b]); } }); } });
      comps[s] = n;
    });
    const ownersOf = (list) => new Set(list.map(([c, r]) => own[k(c, r)]).filter((v) => v != null));
    const river = landHexes.filter(([c, r]) => CT[r][c] === "R");
    const langOwners = {}; landHexes.forEach(([c, r]) => { const g = CONTINENT.lang(c, r), o = own[k(c, r)]; if (o == null) return; (langOwners[g] = langOwners[g] || new Set()).add(o); });
    const islands = landHexes.filter(([c, r]) => CT[r][c] === "I");
    const pairInfo = {};
    Object.keys(pairs).forEach((pk) => {
      const e = pairs[pk], [a, b] = pk.split("-").map(Number);
      const hexIn = (fn) => e.some(([p, q]) => fn(p) || fn(q));
      pairInfo[pk] = {
        mountain: hexIn(([c, r]) => CT[r][c] === "M"),
        river: hexIn(([c, r]) => CT[r][c] === "R"),
        oil: ownersOf(CONTINENT.oil).has(a) && ownersOf(CONTINENT.oil).has(b),
        splitsLang: Object.keys(langOwners).filter((g) => langOwners[g].has(a) && langOwners[g].has(b)).map((g) => CONTINENT.langNames[g]),
        oldLine: e.every(([p, q]) => Math.min(p[0], q[0]) <= CONTINENT.oldLine && Math.max(p[0], q[0]) >= CONTINENT.oldLine - 1)
      };
    });
    return { pairs, pairInfo, states, coast, comps, oilOwners: ownersOf(CONTINENT.oil), riverOwners: ownersOf(river), islandOwners: ownersOf(islands), nearCoast: own[k(13, 5)], neOwner: own[k(11, 1)] };
  }

  function continentSVG(A, opts) {
    const g = hexGeom(CC, CR, 26), own = S.sv.own, L = UI.svLayer;
    const terrFill = { L: "#EFE6CF", M: "#C9B99A", D: "#E8D9AE", R: "#EFE6CF", I: "#EFE6CF", ".": "#CFE0EE" };
    const langCol = { 1: "#7FA7C9", 2: "#E3B28A", 3: "#9CC9A6", 4: "#C4A6D6" }, relCol = { A: "#E8D27C", B: "#9AD0CF" };
    let seaOwner = {};
    if (L.sea) {
      const dist = {}, q = [];
      landHexes.forEach(([c, r]) => { const o = own[k(c, r)]; if (o == null) return; neighbors(c, r).forEach(([nc, nr]) => { if (isSea(nc, nr) && dist[k(nc, nr)] == null) { dist[k(nc, nr)] = 1; seaOwner[k(nc, nr)] = o; q.push([nc, nr]); } }); });
      while (q.length) { const [c, r] = q.shift(); const d = dist[k(c, r)]; if (d >= 5) continue; neighbors(c, r).forEach(([nc, nr]) => { if (isSea(nc, nr) && dist[k(nc, nr)] == null) { dist[k(nc, nr)] = d + 1; seaOwner[k(nc, nr)] = seaOwner[k(c, r)]; q.push([nc, nr]); } }); }
      seaOwner = { owner: seaOwner, dist };
    }
    let hexes = "", marks = "", edges = "", sel = "";
    for (let r = 0; r < CR; r++) for (let c = 0; c < CC; c++) {
      const t = CT[r][c], [x, y] = g.center(c, r), o = own[k(c, r)];
      let fill = terrFill[t];
      if (t !== ".") {
        if (L.lang) fill = langCol[CONTINENT.lang(c, r)];
        else if (L.rel) fill = relCol[CONTINENT.rel(c, r)];
      }
      let overlay = "";
      if (t !== "." && o != null && !L.lang && !L.rel) overlay = `<polygon points="${pts(g.corners(x, y))}" fill="${STATE_COLORS[o]}" fill-opacity=".55" pointer-events="none"/>`;
      if (t !== "." && o != null && (L.lang || L.rel)) overlay = `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6" fill="${STATE_COLORS[o]}" stroke="#fff" pointer-events="none"/>`;
      if (t === "." && L.sea && seaOwner.dist && seaOwner.dist[k(c, r)]) {
        const d = seaOwner.dist[k(c, r)], op = d === 1 ? 0.5 : d === 2 ? 0.32 : 0.14;
        overlay = `<polygon points="${pts(g.corners(x, y))}" fill="${STATE_COLORS[seaOwner.owner[k(c, r)]]}" fill-opacity="${op}" pointer-events="none"/>`;
      }
      hexes += `<polygon class="hex" points="${pts(g.corners(x, y))}" fill="${fill}" data-k="${k(c, r)}"/>${overlay}`;
      const ic = (name, sz) => `<image href="img/${name}.webp" x="${(x - sz / 2).toFixed(1)}" y="${(y - sz / 2).toFixed(1)}" width="${sz}" height="${sz}" pointer-events="none"/>`;
      if (t === "M") marks += ic("icon_mountain", 30);
      if (t === "D") marks += ic("icon_desert", 26);
      if (t === "I") marks += ic("icon_island", 26);
      if (t === "R") marks += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7" fill="#2563A8" fill-opacity=".75" pointer-events="none"/>`;
      if (L.res) {
        if (has(CONTINENT.oil, c, r)) marks += ic("icon_oil", 30);
        if (has(CONTINENT.water, c, r)) marks += ic("icon_spring", 30);
        if (has(CONTINENT.mines, c, r)) marks += ic("icon_mine", 30);
        if (has(CONTINENT.pocket, c, r)) marks += ic("icon_town", 30);
      }
    }
    if (A) Object.keys(A.pairs).forEach((pk) => A.pairs[pk].forEach(([a, b]) => { const e = sharedEdge(g, a, b); edges += line(e, "", 'stroke="#1E2A2F" stroke-width="4" stroke-linecap="round" pointer-events="none"'); if (S.sv.sel === pk) sel += line(e, "", 'stroke="#B4461A" stroke-width="8" stroke-linecap="round" pointer-events="none"'); }));
    let extra = "";
    if (!L.lang && !L.rel) {
      const sums = {};
      landHexes.forEach(([c, r]) => { const o = own[k(c, r)]; if (o == null || CT[r][c] === "I") return; const [x, y] = g.center(c, r); const t = (sums[o] = sums[o] || [0, 0, 0]); t[0] += x; t[1] += y; t[2]++; });
      Object.keys(sums).forEach((o) => { const [sx, sy, n] = sums[o]; if (n < 3) return;
        extra += `<text x="${(sx / n).toFixed(0)}" y="${(sy / n).toFixed(0)}" text-anchor="middle" dominant-baseline="middle" font-family="Space Grotesk, sans-serif" font-weight="700" font-size="17" fill="#1E2A2F" stroke="#fff" stroke-width="4" paint-order="stroke" pointer-events="none">${esc(sName(+o))}</text>`; });
    }
    if (L.old) { const x = g.center(CONTINENT.oldLine, 0)[0]; extra += `<line x1="${x.toFixed(1)}" y1="20" x2="${x.toFixed(1)}" y2="${(g.H - 20).toFixed(1)}" stroke="#5A4A2E" stroke-width="3" stroke-dasharray="10 8" pointer-events="none"/>`; }
    if (L.out) extra += `<text x="${(g.W / 2).toFixed(0)}" y="16" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" fill="#1E2A2F">▲ Northern power</text><text x="${(g.W - 8).toFixed(0)}" y="${(g.H / 2).toFixed(0)}" text-anchor="end" font-family="IBM Plex Mono, monospace" font-size="13" fill="#1E2A2F" transform="rotate(90 ${(g.W - 8).toFixed(0)} ${(g.H / 2).toFixed(0)})">Eastern power ▶</text>`;
    return `<div class="mapbox"><svg id="cmap" viewBox="0 0 ${g.W.toFixed(0)} ${g.H.toFixed(0)}" role="img" aria-label="Hex map of the new continent">${hexes}${marks}${edges}${sel}${extra}</svg></div>`;
  }

  /* ---------------------------------------------------------------- SURVEY */
  function survey() {
    const A = analyze(), sv = S.sv, tab = UI.svTab;
    const claimed = landHexes.filter(([c, r]) => sv.own[k(c, r)] != null).length;
    const allClaimed = claimed === landHexes.length;
    const used = A.states.length;
    const pks = Object.keys(A.pairs);
    const labeled = pks.filter((pk) => { const b = sv.borders[pk]; return b && b.type && b.func && b.status; });
    const typesUsed = new Set(labeled.map((pk) => sv.borders[pk].type)).size;
    const typesNeed = Math.min(4, pks.length);
    const tabs = [["draw", "1 · Draw states"], ["label", "2 · Label borders"], ["sea", "3 · Sea zones and deals"], ["predict", "4 · Predict"]];
    const canLabel = allClaimed && used === sv.n;
    const canSea = canLabel && labeled.length === pks.length && typesUsed >= typesNeed;
    const strNeeded = [...A.islandOwners].some((o) => o !== A.nearCoast);
    const canPredict = canSea && (!strNeeded || sv.strait != null);
    const lines = pks.concat(["sea"]);
    const canGo = canPredict && lines.every((pk) => sv.pred[pk]);
    const gate = { draw: true, label: canLabel || UNLOCK, sea: canSea || UNLOCK, predict: canPredict || UNLOCK };
    const nav = `<nav class="steps">${tabs.map(([t, n]) => `<button type="button" class="${t === tab ? "on" : ""}" data-act="svtab" data-t="${t}" ${gate[t] ? "" : "disabled"}>${n}</button>`).join("")}</nav>`;
    const layerChk = (key, label) => `<button type="button" class="chip sm ${UI.svLayer[key] ? "on" : ""}" aria-pressed="${!!UI.svLayer[key]}" data-act="svlayer" data-k="${key}">${label}</button>`;
    const layers = `<div class="layerrow"><span class="kicker">Map layers</span><div class="row" style="gap:6px">${layerChk("lang", "Language")}${layerChk("rel", "Religion")}${layerChk("res", "Resources")}${layerChk("old", "Old colonial line")}${layerChk("out", "Outside powers")}${layerChk("sea", "Sea zones")}</div></div>`;
    const iconkey = `<div class="iconkey">${[["icon_oil", "Oil"], ["icon_spring", "Fresh water"], ["icon_mine", "Gold and copper"], ["icon_town", "Minority town"], ["icon_mountain", "Mountains"], ["icon_desert", "Desert"], ["icon_island", "Islands"]].map(([f, l]) => `<span><img src="img/${f}.webp" alt="" width="24" height="24">${l}</span>`).join("")}<span><i class="riverdot"></i>River</span></div>`;
    let left = "", right = "", hint = "", next = "";
    if (tab === "draw") {
      left = `<div class="tools"><span class="kicker">How many states?</span><div class="row">${[4, 5].map((n) => `<button type="button" class="chip ${sv.n === n ? "on" : ""}" data-act="svn" data-n="${n}">${n}</button>`).join("")}</div>
        <span class="kicker">Paint with</span>${Array.from({ length: sv.n }, (_, i) => `<button type="button" class="swatch ${sv.cur === i ? "on" : ""}" data-act="svcur" data-i="${i}"><i style="background:${STATE_COLORS[i]}"></i><span data-sname="${i}">${esc(sName(i))}</span></button>`).join("")}
        <button type="button" class="swatch ${sv.cur === -1 ? "on" : ""}" data-act="svcur" data-i="-1"><i style="background:#fff;border:2px solid #8A8F94"></i>Erase</button>
        <span class="kicker">Tool</span><div class="row" style="gap:6px"><button type="button" class="chip ${UI.svTool === "paint" ? "on" : ""}" aria-pressed="${UI.svTool === "paint"}" data-act="svtool" data-t="paint">Brush</button><button type="button" class="chip ${UI.svTool === "fill" ? "on" : ""}" aria-pressed="${UI.svTool === "fill"}" data-act="svtool" data-t="fill">Fill</button></div>
        <span class="small">${UI.svTool === "fill" ? "Fill colors all connected hexagons at once." : "Tap or drag across hexagons."}</span>
        <button type="button" class="chip" data-act="svclear">${UI.confirmClear ? "Tap again to clear" : "Clear the map"}</button></div>`;
      right = `${layers}<div class="card"><strong>Name your states</strong>${Array.from({ length: sv.n }, (_, i) => `<label class="row" style="gap:8px;flex-wrap:nowrap"><i style="width:16px;height:16px;border-radius:4px;background:${STATE_COLORS[i]};flex-shrink:0"></i><input type="text" data-bind="sv.names.${i}" value="${esc(sv.names[i])}" placeholder="State ${i + 1}" autocomplete="off"></label>`).join("")}</div>
        <div class="card checklist"><strong>Your checklist</strong>
        <div class="${allClaimed ? "ok" : "no"}">${allClaimed ? "✓" : "○"} Every land hex claimed (${claimed} of ${landHexes.length}, islands too)</div>
        <div class="${used === sv.n ? "ok" : "no"}">${used === sv.n ? "✓" : "○"} All ${sv.n} states used</div></div>
        <p class="small">Tap or drag across the hexagons to paint. Check every layer first: would your line split a group, a river, or a resource?</p>`;
      hint = gate.label && canLabel ? "" : "Paint every hex, then label the borders"; next = `<button type="button" class="btn primary" data-act="svtab" data-t="label" ${gate.label ? "" : "disabled"}>Next: Label borders</button>`;
    }
    if (tab === "label" && !sv.sel) { const f = Object.keys(A.pairs).find((pk) => { const b = sv.borders[pk] || {}; return !(b.type && b.func && b.status); }); if (f) sv.sel = f; }
    if (tab === "label") {
      const firstOpen = pks.find((pk) => { const b = sv.borders[pk] || {}; return !(b.type && b.func && b.status); });
      const openPk = sv.sel && pks.includes(sv.sel) ? sv.sel : firstOpen;
      const rowsArr = pks.map((pk) => { const b = sv.borders[pk] || {}, info = A.pairInfo[pk];
        if (pk !== openPk) { const done = b.type && b.func && b.status;
          return `<button type="button" class="chip sm bchip ${done ? "done" : ""}" data-act="svsel" data-pk="${pk}" title="${done ? esc(b.type + " · " + b.func + " · " + b.status) : "Not labeled yet"}">${done ? "✓ " : "○ "}${esc(pairName(pk))}</button>`; }
        const pings = []; if (info.oil) pings.push("splits the oil field"); if (info.river) pings.push("crosses the river"); if (info.splitsLang.length) pings.push("splits " + info.splitsLang.join(" and ")); if (info.mountain) pings.push("runs through mountains");
        const grp = (field, title, list) => `<div class="cgroup" role="group" aria-label="${title}"><span class="small"><b>${title}</b></span><div class="row" style="gap:6px">${list.map((o) => `<button type="button" class="chip sm ${b[field] === o ? "on" : ""}" aria-pressed="${b[field] === o}" data-act="bset" data-pk="${pk}" data-f="${field}" data-v="${esc(o)}">${esc(o)}</button>`).join("")}</div></div>`;
        return `<div class="borderrow sel"><strong style="font-size:16px">${esc(pairName(pk))} <span class="small">(highlighted on the map)</span></strong>${grp("type", "How was it made?", BORDER_TYPES)}${grp("func", "Who can cross?", BORDER_FUNCTIONS)}${grp("status", "How far did you mark it?", BORDER_STATUS)}
          ${pings.length ? `<div class="alert" style="grid-column:1/-1"><b>Sensor ping:</b> this line ${pings.join(", ")}.</div>` : ""}</div>`; });
      left = `<div class="tools">${layers}</div>`;
      right = `<div class="stack"><strong>Label every border <span class="small">(tap one to open it)</span></strong><div class="row" style="gap:6px">${pks.filter((pk) => pk !== openPk).map((pk) => rowsArr[pks.indexOf(pk)]).join("")}</div>${openPk ? rowsArr[pks.indexOf(openPk)] : ""}
        <div class="card checklist"><div class="${labeled.length === pks.length ? "ok" : "no"}">${labeled.length === pks.length ? "✓" : "○"} All ${pks.length} borders labeled</div>
        <div class="${typesUsed >= typesNeed ? "ok" : "no"}">${typesUsed >= typesNeed ? "✓" : "○"} At least ${typesNeed} different boundary types (${typesUsed} so far)</div></div></div>`;
      hint = labeled.length === pks.length && typesUsed >= typesNeed ? "" : "Label every border"; next = `<button type="button" class="btn primary" data-act="svtab" data-t="sea" ${gate.sea ? "" : "disabled"}>Next: Sea zones and deals</button>`;
    }
    if (tab === "sea") {
      const opts = [["The mainland state gets all 20 miles.", false], ["Split at the midpoint: 10 miles each.", true], ["The island state gets all 20 miles.", false], ["Nobody owns it, so it counts as the high seas.", false]];
      const strait = strNeeded ? `<div class="card"><strong style="line-height:1.4">The islands are only 20 nautical miles from the mainland, and a different state owns them. Under the UN law of the sea, how is the water split?</strong>
        ${opts.map((o, i) => { let cls = sv.strait == null ? "" : o[1] ? "right" : sv.strait === i ? "wrong" : ""; return `<label class="opt ${cls}"><input type="radio" name="st" data-act="strait" data-i="${i}" ${sv.strait === i ? "checked" : ""}> ${esc(o[0])}</label>`; }).join("")}
        ${sv.strait != null ? `<span class="why">When two coasts are less than 24 nautical miles apart, the water between them is split in half (AMSCO p. 229).</span>` : ""}</div>`
        : `<div class="card"><strong>The islands belong to the same state as the nearest coast.</strong><span class="small">No strait to split, and that state's EEZ grows by up to 200 nautical miles around every island.</span></div>`;
      const deals = AGREEMENTS.map((a) => `<label class="row" style="gap:8px;font-size:15px;flex-wrap:nowrap"><input type="checkbox" data-act="deal" data-k="${a.key}" ${sv.deals.includes(a.key) ? "checked" : ""} ${!sv.deals.includes(a.key) && sv.deals.length >= 2 ? "disabled" : ""}> ${esc(a.label)}</label>`).join("");
      left = `<div class="tools">${layers}</div>`;
      right = `${strait}<div class="card"><strong>Sign two treaties (no more)</strong><span class="small">Deals between states can ease stress later. You can pick two.</span>${deals}</div>`;
      hint = strNeeded && sv.strait == null ? "Answer the strait question" : ""; next = `<button type="button" class="btn primary" data-act="svtab" data-t="predict" ${gate.predict ? "" : "disabled"}>Next: Predict</button>`;
      if (!UI.svLayer.sea) { UI.svLayer.sea = true; return survey(); }
    }
    if (tab === "predict") {
      const rows = lines.map((pk) => `<div class="row" style="justify-content:space-between;background:#fff;border:2px solid var(--line);border-radius:8px;padding:8px"><button type="button" class="chip ${sv.sel === pk ? "on" : ""}" data-act="svsel" data-pk="${pk}">${esc(pairName(pk))}</button>
        <div class="row" style="gap:6px">${SCALE.map((s) => `<button type="button" class="num ${sv.pred[pk] === s.n ? "on" : ""}" title="${s.label}" data-act="pred" data-pk="${pk}" data-n="${s.n}">${s.n}</button>`).join("")}</div></div>`).join("");
      left = `<div class="tools">${layers}</div>`;
      right = `<div class="stack"><strong>Predict a surface reading for every line, 50 years from now</strong><p class="small">1 Stable · 2 Tremors · 3 Moderate · 4 Strong · 5 Major Quake. These are locked in when the aftershocks start.</p>${rows}</div>`;
      hint = canGo ? "" : "Predict every line"; next = `<button type="button" class="btn primary" data-act="startaf" ${canGo || UNLOCK ? "" : "disabled"}>Lock borders, start aftershocks</button>`;
    }
    return `${top("Build · Survey the new continent", hubLink)}<div class="stepbar">${nav}</div><main class="main plain">${tab === "draw" ? left : ""}
      <section class="grow stack mapcol" style="flex:999 1 480px"><div class="mapfit">${continentSVG(A)}</div>${tab !== "draw" ? layers : ""}${tab === "sea" ? `<div class="small zonekey"><b>Sea zones (UN law of the sea):</b> darkest blue = territorial sea, to 12 nautical miles, full control. Next = contiguous zone, to 24, can stop smugglers. Lightest = EEZ, to 200, only that state fishes or drills. Past that = high seas, open to all.</div>` : iconkey}</section>
      <aside class="side stack" style="flex:0 1 ${tab === "label" ? 470 : 420}px">${right}</aside></main>
      <footer class="foot"><button type="button" class="btn" data-act="hazard">Hazard map</button><span class="hint">${hint}</span>${next}</footer>`;
  }

  /* ---------------------------------------------------------------- AFTERSHOCKS */
  function effects(n, A) {
    const sv = S.sv, out = {}, add = (pk, d, why) => { if (!out[pk]) out[pk] = { d: 0, why: [] }; out[pk].d += d; out[pk].why.push(why); };
    const pks = Object.keys(A.pairs), deal = (x) => sv.deals.includes(x);
    const ofState = (s) => pks.filter((pk) => pk.split("-").map(Number).includes(s));
    if (n === 1) pks.forEach((pk) => { if (A.pairInfo[pk].oil) add(pk, deal("oil") ? 0 : 2, deal("oil") ? "Splits the oil field, but the joint drilling deal holds" : "Splits the oil field with no sharing deal"); });
    if (n === 2) pks.forEach((pk) => { if (A.pairInfo[pk].river) add(pk, deal("water") ? 0 : 2, deal("water") ? "The water treaty holds" : "The river crosses this border and there is no water treaty"); });
    if (n === 3) pks.forEach((pk) => { if ((sv.borders[pk] || {}).func === "Open") add(pk, deal("refugee") ? 0 : 1, deal("refugee") ? "Open, with a shared refugee plan" : "Open border with no shared refugee plan"); });
    if (n === 4) pks.forEach((pk) => { const g = A.pairInfo[pk].splitsLang; if (g.length) add(pk, 2, "Splits " + g.join(" and ")); });
    if (n === 5) pks.forEach((pk) => { if (A.pairInfo[pk].mountain && (sv.borders[pk] || {}).status === "Defined only") add(pk, 2, "A mountain line that was only defined, never mapped or marked"); });
    if (n === 6 && A.neOwner != null) ofState(A.neOwner).forEach((pk) => add(pk, deal("pact") ? 1 : 2, deal("pact") ? sName(A.neOwner) + " is courted by the outside power, but the security pact helps" : sName(A.neOwner) + " sits between the outside powers with no allies"));
    if (n === 7) { const diff = [...A.islandOwners].some((o) => o !== A.nearCoast); if (diff) add("sea", sv.strait === 1 ? 0 : 2, sv.strait === 1 ? "Strait split at the midpoint" : "Overlapping waters were never split fairly"); }
    if (n === 8) A.states.forEach((s) => { if (!A.coast[s]) ofState(s).forEach((pk) => add(pk, deal("port") ? 1 : 2, sName(s) + " is landlocked" + (deal("port") ? ", but has a port treaty" : " with no port treaty"))); });
    if (n === 9) A.states.forEach((s) => { if (A.comps[s] > 1) ofState(s).forEach((pk) => add(pk, deal("corridor") ? 0 : 2, sName(s) + " is split into pieces" + (deal("corridor") ? ", but the corridor deal holds" : " with no corridor deal"))); });
    if (n === 10) pks.forEach((pk) => { const f = (sv.borders[pk] || {}).func; if (f === "Open" || f === "Controlled") add(pk, -1, "Trade bloc: checks drop"); });
    return out;
  }
  function startAftershocks() {
    const nine = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(() => Math.random() - 0.5).slice(0, 3).sort((a, b) => AFTERSHOCKS[a - 1].year - AFTERSHOCKS[b - 1].year);
    S.af = { deck: nine.concat([10]), i: 0, cur: Object.assign({}, S.sv.pred), last: null, log: [], note: "" };
  }
  function drawCard() {
    const af = S.af, A = analyze(), n = af.deck[af.i], fx = effects(n, A);
    Object.keys(fx).forEach((pk) => { af.cur[pk] = Math.max(1, Math.min(5, (af.cur[pk] || 1) + fx[pk].d)); });
    af.last = { n, fx: Object.fromEntries(Object.entries(fx).map(([pk, v]) => [pk, { d: v.d, why: v.why.join("; ") }])) };
    af.log.push(af.last); af.i++;
  }
  function aftershocks() {
    const af = S.af; if (!af) return hub();
    const lines = Object.keys(S.sv.pred);
    const card = af.last ? AFTERSHOCKS[af.last.n - 1] : null;
    const tl = af.deck.map((n, i) => `<span class="dot ${i < af.i ? "on" : ""}">Card ${i + 1}${i < af.i ? " · Year " + AFTERSHOCKS[n - 1].year : ""}</span>${i < af.deck.length - 1 ? '<span class="ln"></span>' : ""}`).join("");
    const left = card ? `<div class="event"><div class="art">${pic(card.img, "Event art: " + card.title)}</div><div style="padding:16px" class="stack" style="gap:8px">
        <span class="kicker acc">Aftershock ${af.i} of ${af.deck.length} · ${esc(card.type)} · Year ${card.year}</span><h1 style="font-size:26px">${esc(card.title)}</h1>
        <span style="font-size:15px"><b style="color:var(--accent)">Up:</b> ${esc(card.up)}</span><span style="font-size:15px"><b style="color:var(--blue)">Down:</b> ${esc(card.down)}</span></div></div>`
      : `<div class="card ink"><h2>Your borders are locked</h2><p>Fifty years are about to pass. Draw the first card to see what shakes.</p></div>`;
    const rows = lines.map((pk) => { const f = af.last && af.last.fx[pk]; const now = af.cur[pk];
      return `<span style="font-size:15px;${f ? "font-weight:700" : ""}">${esc(pairName(pk))}</span><span class="big" style="color:${SURF_COLORS[S.sv.pred[pk] - 1]}">${S.sv.pred[pk]}</span>
        <span class="big" style="color:${SURF_COLORS[now - 1]}">${now}${f && f.d ? `<span style="font-size:15px"> (${f.d > 0 ? "+" : "−"}${Math.abs(f.d)})</span>` : ""}</span><span class="whycol" style="font-size:14px">${f ? esc(f.why) : af.last ? "Not affected by this card" : ""}</span>`; }).join("");
    const done = af.i >= af.deck.length;
    return `${top("Build · Aftershocks", hubLink)}<div class="timeline">${tl}</div><main class="main plain">
      <section class="stack" style="flex:1 1 380px;min-width:0">${left}</section>
      <section class="grow stack"><h2>What happened to your borders?</h2><div class="ctable"><span class="kicker">Line</span><span class="kicker">Predicted</span><span class="kicker">Now</span><span class="kicker whycol">Why</span>${rows}</div>
        ${done ? `<div class="card ink"><label for="note" style="font-weight:700">Field note: which border would you redraw, and which stop taught you why?</label><textarea id="note" rows="3" data-bind="af.note">${esc(af.note)}</textarea></div>` : ""}</section></main>
      <footer class="foot"><button type="button" class="btn" data-act="survey">View map</button><span class="hint"></span>
      ${done ? `<button type="button" class="btn primary" data-act="exit">Exit FRQ</button>` : `<button type="button" class="btn primary" data-act="draw">Draw ${af.i ? "next" : "the first"} card</button>`}</footer>`;
  }

  /* ---------------------------------------------------------------- EXIT + REPORT */
  function exitScreen() {
    const A = analyze(), f = S.frq, pks = Object.keys(A.pairs);
    const opts = pks.map((pk) => `<option value="${pk}" ${f.pair === pk ? "selected" : ""}>${esc(pairName(pk))}${S.sv.borders[pk] && S.sv.borders[pk].type ? " (" + esc(S.sv.borders[pk].type) + ")" : ""}</option>`).join("");
    const fld = (key, label, rows) => `<label class="stack" style="gap:4px"><span style="font-weight:700">${label}</span><textarea rows="${rows || 2}" data-bind="frq.${key}">${esc(f[key])}</textarea></label>`;
    return `${top("Exit FRQ", hubLink)}<main class="main plain"><section class="grow stack exitform"><h1>Defend one border</h1>
      <p style="font-size:17px">Pick one border you drew. Fill in the sentence frame to explain why you chose its type. Back it up with two different stops.</p>
      <label class="stack" style="gap:4px"><span style="font-weight:700">Border</span><select data-bind="frq.pair"><option value="">Choose a border</option>${opts}</select></label>
      ${fld("although", "Although... (the best point for the other side)")}${fld("claim", "...I chose this type of border...")}${fld("because1", "...because... (evidence from one stop)")}${fld("because2", "...and because... (evidence from a different stop)")}
      </section><aside class="side stack">${frqCheck()}
      <div class="card"><strong>Example (on a different topic)</strong><span style="font-size:15px">Although summer break gives students time to rest, schools should make it shorter, because students forget less and teachers spend less time reviewing.</span></div></aside></main>
      <footer class="foot"><button type="button" class="btn" data-act="after">Aftershocks</button><span class="hint"></span><button type="button" class="btn primary" data-act="report">See the report</button></footer>`;
  }
  function frqCheck() {
    const f = S.frq, all = [f.claim, f.because1, f.because2].join(" ").toLowerCase();
    const typeWords = ["antecedent", "subsequent", "superimposed", "consequent", "geometric", "physical", "cultural", "open", "controlled", "militarized", "demarcated", "delimited", "defined"];
    const stopHits = STOPS.filter((s) => [s.short, s.title].concat(s.short.split(" ")).some((w) => w.length > 4 && all.includes(w.toLowerCase()))).length;
    const checks = [
      ["You chose a border", !!f.pair],
      ["Your claim names a boundary type (like geometric or physical consequent)", typeWords.some((w) => f.claim.toLowerCase().includes(w))],
      ["You gave a real point for the other side in “Although”", f.although.trim().length >= 15],
      ["Your evidence names at least two different stops", stopHits >= 2],
      ["Each “because” is a full sentence", f.because1.trim().length >= 25 && f.because2.trim().length >= 25]
    ];
    return `<div class="card ink" id="frqcheck"><strong>Self-check</strong>${checks.map((c) => `<span class="task ${c[1] ? "done" : ""}"><i aria-hidden="true">${c[1] ? "✓" : ""}</i>${esc(c[0])}</span>`).join("")}</div>`;
  }
  function reportScreen() {
    const A = analyze(), names = S.names.filter((x) => x.trim()).join(" + ") || "[names]";
    const stopRows = STOPS.map((s) => { const d = st(s.id); return `<tr><td>${s.num ? s.num + ". " : ""}${esc(s.title)}</td><td>${avgSurface(s) ? avgSurface(s).toFixed(1) : "–"}</td><td>${esc(d.pressure || "–")}</td><td>${esc(d.source || "–")}</td><td>${esc(d.because)}</td></tr>`; }).join("");
    const cmp = ["A", "B", "C", "D"].map((m) => `<tr><td>${esc(MATCHUPS[m].title)}</td><td>${esc(S.compare[m] || "")}</td></tr>`).join("");
    const bRows = Object.keys(A.pairs).map((pk) => { const b = S.sv.borders[pk] || {}; return `<tr><td>${esc(pairName(pk))}</td><td>${esc(b.type || "")}</td><td>${esc(b.func || "")}</td><td>${esc(b.status || "")}</td><td>${S.sv.pred[pk] || ""}</td><td>${S.af ? S.af.cur[pk] || "" : ""}</td></tr>`; }).join("");
    const f = S.frq;
    return `${top("Report", hubLink)}<main class="main plain report"><section class="grow stack">
      <div class="row noprint"><button type="button" class="btn primary" data-act="print">Print or save as PDF</button>
      <button type="button" class="btn" data-act="reset">${UI.confirmReset ? "Tap again to erase all work" : "Start over"}</button></div>
      <h1>Fault Lines report: ${esc(names)}</h1>
      <h2>Stop readings</h2><table><tr><th>Stop</th><th>Surface</th><th>Pressure</th><th>Source</th><th>Because</th></tr>${stopRows}</table>
      <h2>Matchup comparisons</h2><table>${cmp}</table>
      <h2>Rule for the new continent</h2><p>${esc(S.rule)}</p>
      <h2>The new continent</h2><table><tr><th>Border</th><th>Type</th><th>Crossing</th><th>Marking</th><th>Predicted</th><th>After 50 years</th></tr>${bRows}</table>
      <p><b>Treaties:</b> ${esc(S.sv.deals.map((d) => (AGREEMENTS.find((a) => a.key === d) || {}).label).join("; ") || "none")}</p>
      <p><b>Aftershocks drawn:</b> ${S.af ? S.af.log.map((l) => esc(AFTERSHOCKS[l.n - 1].title)).join("; ") : "none yet"}</p>
      <p><b>Field note:</b> ${S.af ? esc(S.af.note) : ""}</p>
      <h2>Exit FRQ</h2><p><b>Border:</b> ${esc(f.pair ? pairName(f.pair) : "")}</p><p>Although ${esc(f.although)} ${esc(f.claim)} because ${esc(f.because1)} and because ${esc(f.because2)}</p>
    </section></main>`;
  }

  /* ---------------------------------------------------------------- render + events */
  function render() {
    const v = S.view.s;
    const html = v === "stop" ? stopScreen() : v === "compare" ? compareScreen() : v === "hazard" ? hazard() : v === "survey" ? survey() : v === "after" ? aftershocks() : v === "exit" ? exitScreen() : v === "report" ? reportScreen() : hub();
    $("#app").className = "app" + (v === "report" || v === "hub" ? "" : " fit") + (v === "hub" ? " hubv" : "");
    $("#app").innerHTML = html;
    requestAnimationFrame(() => {
      const cur = document.querySelector(".story p.cur"), box = document.querySelector(".brief .story");
      if (cur && box && UI.scrollStory) { box.scrollTo({ top: Math.max(0, cur.offsetTop - box.offsetTop - 8), behavior: "smooth" }); UI.scrollStory = false; }
      const db = document.querySelector(".story .defbox"); if (db && box) { const r = db.getBoundingClientRect(), br = box.getBoundingClientRect(); if (r.bottom > br.bottom) box.scrollBy({ top: r.bottom - br.bottom + 8, behavior: "smooth" }); }
      placeCoach();
    });
    document.title = "Fault Lines" + (v === "stop" ? ": " + STOP_BY_ID[S.view.id].title : "");
  }
  function setPath(path, val) {
    const parts = path.split("."); let o = S;
    for (let i = 0; i < parts.length - 1; i++) { if (o[parts[i]] == null) o[parts[i]] = {}; o = o[parts[i]]; }
    o[parts[parts.length - 1]] = val;
  }

  /* Typing never re-renders the page (that would swallow the next click). It only updates the bits that depend on it. */
  document.addEventListener("input", (e) => {
    const b = e.target.getAttribute("data-bind"); if (!b || e.target.tagName === "SELECT") return;
    setPath(b, e.target.value); save();
    if (/\.because$/.test(b) && S.view.s === "stop") {
      const stop = STOP_BY_ID[S.view.id], btn = document.querySelector('[data-act="log"]');
      if (btn) btn.disabled = !(readOk(stop) || UNLOCK);
      const tk = document.getElementById("task-because"), ok = S.stops[stop.id].because.trim().length >= 15;
      if (tk) { tk.classList.toggle("done", ok); tk.querySelector("i").textContent = ok ? "✓" : ""; }
      const left = tasks(stop, "read").filter((t) => !t[1]).length, hint = document.querySelector(".foot .hint");
      if (hint) { hint.textContent = left ? `${left} task${left > 1 ? "s" : ""} left` : "All tasks done. Go on!"; hint.classList.toggle("ready", !left); }
    }
    if (/^frq\./.test(b)) { const box = document.getElementById("frqcheck"); if (box) box.outerHTML = frqCheck(); }
    if (/^sv\.names\./.test(b)) {
      const i = b.split(".")[2];
      document.querySelectorAll('[data-sname="' + i + '"]').forEach((el) => (el.textContent = sName(+i)));
    }
  });
  document.addEventListener("change", (e) => {
    const b = e.target.getAttribute("data-bind");
    if (b && e.target.tagName === "SELECT") { setPath(b, e.target.value); save(); const y = window.scrollY; render(); window.scrollTo(0, y); }
  });

  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-act]"); if (!t) {
      const h = e.target.closest("[data-h]");
      if (h && S.view.s === "stop") { UI.hex = h.getAttribute("data-h").split(",").map(Number); render(); }
      return;
    }
    const act = t.getAttribute("data-act"), id = t.getAttribute("data-id"), i = +t.getAttribute("data-i");
    if (act !== "svclear") UI.confirmClear = false;
    const stop = S.view.s === "stop" ? STOP_BY_ID[S.view.id] : null, d = stop ? st(stop.id) : null;
    switch (act) {
      case "hub": go({ s: "hub" }); return;
      case "help": if (e.target.closest("[data-stop]") && !e.target.closest('button[data-act="help"]')) return; UI.help = !UI.help; break;
      case "open": { const s = STOP_BY_ID[id]; const firstOpen = s.steps.find((x) => !stepOk(s, x)) || s.steps[0]; go({ s: "stop", id, step: isDone(id) ? s.steps[0] : firstOpen }); return; }
      case "step": S.view.step = t.getAttribute("data-step"); UI.term = null; UI.hex = null; UI.flip = false; UI.fault = false; UI.layer = 0; UI.clue = null; UI.pg = 0; UI.vtab = "v0"; UI.src = false; UI.showHQ = st(S.view.id).done && S.view.step === "read"; if (S.view.step === "map") markLayer(); save(); render(); window.scrollTo(0, 0); return;
      case "tut": UI.tut = 0; UI.help = false; break;
      case "guide": S.guide = !S.guide; S.guideHint = true; break;
      case "coachack": { const v = t.getAttribute("data-v"); if (v === "mission") UI.missionAck = true; if (v === "guidehint") S.guideHint = true; break; }
      case "tutgo": UI.tut = i; break;
      case "tutdone": UI.tut = null; S.tutSeen = true; break;
      case "hear": { const v = t.getAttribute("data-v"); d.heard = d.heard || []; if (!d.heard.includes(v)) d.heard.push(v); else d.heard = d.heard.filter((x) => x !== v); break; }
      case "term": { const term = t.getAttribute("data-term"); UI.term = term; if (!d.terms.includes(term)) d.terms.push(term); break; }
      case "layer": UI.layer = i; UI.hex = null; markLayer(); break;
      case "fault": UI.fault = !UI.fault; if (UI.fault) d.faultSeen = true; break;
      case "flip": UI.flip = !UI.flip; break;
      case "srcopen": UI.src = !UI.src; break;
      case "pg": UI.scrollStory = i > (UI.pg || 0); UI.pg = i; UI.term = null; break;
      case "bidd": d.bid = d.bid || {}; d.bid.d = i; break;
      case "bidc": d.bid = d.bid || {}; d.bid.c = i; break;
      case "vtab": UI.vtab = t.getAttribute("data-v"); break;
      case "mapans": d.mapAns = i; break;
      case "clue": UI.clue = i; break;
      case "clueclose": UI.clue = null; break;
      case "tag": d.tags[i] = t.getAttribute("data-v"); break;
      case "rd": d.read[t.getAttribute("data-v")] = +t.getAttribute("data-n"); break;
      case "press": d.pressure = t.getAttribute("data-v"); break;
      case "src": d.source = t.getAttribute("data-v"); break;
      case "ev": { const ix = d.ev.indexOf(i); if (ix >= 0) d.ev.splice(ix, 1); else if (d.ev.length < 2) d.ev.push(i); break; }
      case "log": d.done = true; UI.showHQ = true; break;
      case "afterlog": {
        const ms = matchupStops(stop.matchup);
        if (MATCHUPS[stop.matchup].compare && ms.every((s) => isDone(s.id)) && !(S.compare[stop.matchup] || "").trim()) { go({ s: "compare", m: stop.matchup }); return; }
        const n = nextStop(); if (n) { go({ s: "stop", id: n.id, step: n.steps[0] }); return; } go({ s: "hazard" }); return;
      }
      case "compare": go({ s: "compare", m: t.getAttribute("data-m") }); return;
      case "cmpdone": { const n = nextStop(); if (n) go({ s: "stop", id: n.id, step: n.steps[0] }); else go({ s: "hazard" }); return; }
      case "hazard": go({ s: "hazard" }); return;
      case "rank": { const dd = +t.getAttribute("data-d"), j = i + dd; const r = S.rank; [r[i], r[j]] = [r[j], r[i]]; break; }
      case "survey": go({ s: "survey" }); return;
      case "svtab": UI.svTab = t.getAttribute("data-t"); S.sv.sel = null; if (UI.svTab !== "sea") UI.svLayer.sea = UI.svTab === "predict"; break;
      case "svn": S.sv.n = +t.getAttribute("data-n"); if (S.sv.n === 4) { Object.keys(S.sv.own).forEach((kk) => { if (S.sv.own[kk] === 4) delete S.sv.own[kk]; }); if (S.sv.cur === 4) S.sv.cur = 0; } break;
      case "svcur": S.sv.cur = i; break;
      case "svtool": UI.svTool = t.getAttribute("data-t"); break;
      case "svclear": if (!UI.confirmClear) { UI.confirmClear = true; break; } S.sv.own = {}; S.sv.borders = {}; S.sv.pred = {}; UI.confirmClear = false; break;
      case "bset": { const pk = t.getAttribute("data-pk"), bb = (S.sv.borders[pk] = S.sv.borders[pk] || {}); bb[t.getAttribute("data-f")] = t.getAttribute("data-v"); S.sv.sel = pk;
        if (bb.type && bb.func && bb.status) { const nx = Object.keys(analyze().pairs).find((p) => { const o = S.sv.borders[p] || {}; return !(o.type && o.func && o.status); }); if (nx) S.sv.sel = nx; }
        break; }
      case "svlayer": { const kk = t.getAttribute("data-k"); UI.svLayer[kk] = !UI.svLayer[kk]; if (kk === "lang" && UI.svLayer.lang) UI.svLayer.rel = false; if (kk === "rel" && UI.svLayer.rel) UI.svLayer.lang = false; break; }
      case "svsel": { const pk = t.getAttribute("data-pk"); S.sv.sel = UI.svTab === "label" ? pk : (S.sv.sel === pk ? null : pk); break; }
      case "strait": S.sv.strait = i; break;
      case "deal": { const kk = t.getAttribute("data-k"), ix = S.sv.deals.indexOf(kk); if (ix >= 0) S.sv.deals.splice(ix, 1); else if (S.sv.deals.length < 2) S.sv.deals.push(kk); break; }
      case "pred": S.sv.pred[t.getAttribute("data-pk")] = +t.getAttribute("data-n"); break;
      case "startaf": startAftershocks(); go({ s: "after" }); return;
      case "after": go({ s: "after" }); return;
      case "draw": drawCard(); break;
      case "exit": go({ s: "exit" }); return;
      case "report": UI.confirmReset = false; go({ s: "report" }); return;
      case "print": window.print(); return;
      case "reset": if (!UI.confirmReset) { UI.confirmReset = true; break; } S = fresh(); UI.confirmReset = false; save(); go({ s: "hub" }); return;
      default: return;
    }
    save(); const y = window.scrollY; render(); window.scrollTo(0, y);
  });
  function markLayer() { const stop = STOP_BY_ID[S.view.id]; if (!stop.map) return; const key = stop.map.layers[UI.layer].key, d = st(stop.id); if (!d.layers.includes(key)) d.layers.push(key); }

  /* painting on the continent */
  let painting = false;
  function paintAt(el) {
    if (!el || S.view.s !== "survey" || UI.svTab !== "draw") return;
    const hx = el.closest && el.closest("[data-k]"); if (!hx) return;
    const kk = hx.getAttribute("data-k"), [c, r] = kk.split(",").map(Number);
    if (!isLand(c, r)) return;
    if (S.sv.cur === -1) delete S.sv.own[kk]; else S.sv.own[kk] = S.sv.cur;
    hx.setAttribute("fill", S.sv.cur === -1 ? "#EFE6CF" : STATE_COLORS[S.sv.cur]);
  }
  function fillAt(el) {
    const hx = el.closest && el.closest("[data-k]"); if (!hx) return;
    const [c0, r0] = hx.getAttribute("data-k").split(",").map(Number); if (!isLand(c0, r0)) return;
    const from = S.sv.own[k(c0, r0)], to = S.sv.cur === -1 ? undefined : S.sv.cur; if (from === to) return;
    const q = [[c0, r0]], seen = new Set([k(c0, r0)]);
    while (q.length) { const [c, r] = q.pop(); if (to === undefined) delete S.sv.own[k(c, r)]; else S.sv.own[k(c, r)] = to;
      neighbors(c, r).forEach(([a, b]) => { const kk = k(a, b); if (!seen.has(kk) && isLand(a, b) && CT[b][a] !== "I" && S.sv.own[kk] === from) { seen.add(kk); q.push([a, b]); } }); }
    S.sv.borders = pruneBorders(); save(); const y = window.scrollY; render(); window.scrollTo(0, y);
  }
  document.addEventListener("pointerdown", (e) => { if (e.target.closest && e.target.closest("#cmap") && UI.svTab === "draw") { e.preventDefault(); if (UI.svTool === "fill") { fillAt(e.target); return; } painting = true; paintAt(e.target); } });
  document.addEventListener("pointermove", (e) => { if (!painting) return; paintAt(document.elementFromPoint(e.clientX, e.clientY)); });
  document.addEventListener("pointerup", () => { if (!painting) return; painting = false; S.sv.borders = pruneBorders(); save(); const y = window.scrollY; render(); window.scrollTo(0, y); });
  function pruneBorders() { const A = analyze(), out = {}; Object.keys(A.pairs).forEach((pk) => { if (S.sv.borders[pk]) out[pk] = S.sv.borders[pk]; }); const pr = {}; Object.keys(S.sv.pred).forEach((pk) => { if (A.pairs[pk] || pk === "sea") pr[pk] = S.sv.pred[pk]; }); S.sv.pred = pr; return out; }

  window.addEventListener("resize", () => placeCoach());
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && UI.src) { UI.src = false; render(); return; }
    if (e.key === "Escape" && (UI.help || UI.tut != null)) { if (UI.tut != null) S.tutSeen = true; UI.help = false; UI.tut = null; save(); render(); } });
  if (S.view.s === "stop" && !STOP_BY_ID[S.view.id]) S.view = { s: "hub" };
  render();
})();
