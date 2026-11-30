// Builds hex-grid versions of real country shapes for the 8 stop maps.
// Output: /home/claude/boundarieslab/maps.js (loaded after data.js).
const tc = require("topojson-client"), d3 = require("d3-geo"), fs = require("fs");
const load = (f) => { const t = require("./node_modules/world-atlas/" + f); return tc.feature(t, t.objects.countries).features; };
const F50 = load("countries-50m.json"), F10 = load("countries-10m.json");

function pip(pt, poly) { // planar point in polygon, lon/lat
  let ins = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) ins = !ins;
  }
  return ins;
}
function neighbors(c, r) {
  const d = r & 1 ? [[1, 0], [1, -1], [0, -1], [-1, 0], [0, 1], [1, 1]] : [[1, 0], [0, -1], [-1, -1], [-1, 0], [-1, 1], [0, 1]];
  return d.map(([dc, dr]) => [c + dc, r + dr]);
}

function build(spec) {
  const feats = (spec.fine ? F10 : F50).filter((f) => d3.geoArea(f) < 2 * Math.PI).filter((f) => {
    const [[x0, y0], [x1, y1]] = d3.geoBounds(f);
    return !(x1 < spec.lon[0] || x0 > spec.lon[1] || y1 < spec.lat[0] || y0 > spec.lat[1]) || x1 < x0;
  });
  const latMid = (spec.lat[0] + spec.lat[1]) / 2, kx = Math.cos((latMid * Math.PI) / 180);
  const Wg = (spec.lon[1] - spec.lon[0]) * kx, Hg = spec.lat[1] - spec.lat[0];
  const cols = spec.cols, size = 1, w = Math.sqrt(3) * size;
  const unit = Wg / (cols * w); // degrees (scaled) per hex unit
  const rows = Math.max(4, Math.round(Hg / unit / (1.5 * size)) + 1);
  const ll = (x, y) => [spec.lon[0] + (x * unit) / kx, spec.lat[1] - y * unit];
  const center = (c, r) => [w * (c + 0.5 + 0.5 * (r & 1)), size * (0.5 + 1.5 * r)];
  const countryAt = (p) => { for (const f of feats) if (d3.geoContains(f, p)) return f.properties.name; return null; };
  const cell = []; // {c,r,lon,lat,country}
  for (let r = 0; r < rows; r++) {
    cell.push([]);
    for (let c = 0; c < cols; c++) {
      const [x, y] = center(c, r), votes = {};
      const pts = [[x, y]].concat(Array.from({ length: 6 }, (_, i) => { const a = (Math.PI / 3) * i + Math.PI / 6; return [x + 0.55 * Math.cos(a), y + 0.55 * Math.sin(a)]; }));
      pts.forEach(([px, py], i) => { const n = countryAt(ll(px, py)) || "~sea"; votes[n] = (votes[n] || 0) + (i === 0 ? 1.5 : 1); });
      const country = Object.entries(votes).sort((a, b) => b[1] - a[1])[0][0];
      const [lon, lat] = ll(x, y);
      cell[r].push({ c, r, lon, lat, country });
    }
  }
  const G = cell.map((row) => row.map((h) => spec.base(h)));
  const at = (c, r) => (r >= 0 && r < rows && c >= 0 && c < cols ? G[r][c] : null);
  const nb = (c, r) => neighbors(c, r).map(([a, b]) => at(a, b)).filter((x) => x);
  const nearest = (lon, lat, pred) => { let best = null, bd = 1e9; cell.flat().forEach((h) => { if (pred && !pred(h)) return; const d = Math.hypot((h.lon - lon) * kx, h.lat - lat); if (d < bd) { bd = d; best = h; } }); return best; };
  if (spec.post) spec.post({ G, cell, at, nb, nearest, rows, cols, pip });
  const extra = spec.layerGrids ? spec.layerGrids({ G, cell, rows, cols }) : {};
  return { grid: G.map((r) => r.join("")), extraGrids: extra, rows, cols };
}

const SPECS = {
  s1: { lon: [-78.0, -62.0], lat: [-51.8, -42.6], cols: 18,
    base: (h) => (h.country === "Chile" ? "C" : h.country === "Argentina" ? "A" : "S"),
    post: ({ G, at, nb, rows, cols, cell }) => {
      const snap = G.map((r) => r.slice());
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const me = snap[r][c], lat = cell[r][c].lat, band = lat <= -44.5 && lat >= -50;
        const touch = (x) => neighbors(c, r).some(([a, b]) => snap[b] && snap[b][a] === x);
        if (me === "C" && touch("A")) G[r][c] = band ? "d" : "P";
        if (me === "A" && touch("C") && band) G[r][c] = "e";
      }
    } },
  s2: { lon: [29.3, 41.7], lat: [-7.2, 1.8], cols: 18,
    base: (h) => {
      const lake = [[31.6, -0.3], [32.2, 0.4], [33.3, 0.35], [34.1, 0.0], [34.6, -0.4], [34.0, -1.1], [33.8, -2.2], [33.0, -2.7], [32.0, -2.5], [31.6, -1.6]];
      const maasai = [[34.7, -0.9], [36.8, -0.9], [37.9, -2.5], [37.8, -4.5], [36.8, -5.7], [35.2, -5.4], [34.6, -3.5]];
      if (pip([h.lon, h.lat], lake)) return h.lat > -1.0 ? "l" : "L";
      if (h.country === "~sea") return "S";
      if (h.country === "Kenya") return pip([h.lon, h.lat], maasai) ? "m" : "K";
      if (h.country === "Tanzania") return pip([h.lon, h.lat], maasai) ? "n" : "T";
      if (h.country === "Uganda") return "U";
      return "O";
    } },
  s3: { lon: [-125.6, -121.4], lat: [48.0, 49.85], cols: 18, fine: true,
    base: (h) => (h.country === "Canada" ? "N" : h.country === "United States of America" ? "U" : "S"),
    post: ({ G, nearest }) => { const h = nearest(-123.05, 48.98); G[h.r][h.c] = "p"; } },
  s4: { lon: [68.0, 80.0], lat: [28.8, 36.6], cols: 18,
    base: (h) => {
      const kash = [[73.0, 32.5], [74.5, 32.3], [75.6, 32.25], [76.8, 32.7], [78.4, 32.6], [79.6, 34.4], [78.0, 35.9], [76.0, 37.0], [74.0, 37.1], [72.6, 36.2], [73.5, 34.6], [73.2, 33.2]];
      const inK = pip([h.lon, h.lat], kash);
      if ((h.country === "Pakistan" || h.country === "India") && inK) return "K";
      if (h.country === "Pakistan") return "P";
      if (h.country === "India") return "I";
      return h.country === "~sea" ? "W" : "O";
    },
    post: ({ G, cell, rows, cols }) => {
      const snap = G.map((r) => r.slice());
      const near = (h, lon, lat) => Math.hypot(h.lon - lon, h.lat - lat) < 0.9;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const h = cell[r][c], touch = (x) => neighbors(c, r).some(([a, b]) => snap[b] && snap[b][a] === x);
        if (snap[r][c] === "P" && touch("I") && near(h, 74.35, 31.55)) G[r][c] = "q";
        if (snap[r][c] === "I" && touch("P") && near(h, 74.87, 31.63)) G[r][c] = "j";
      }
    } },
  s5: { lon: [120.5, 133.5], lat: [33.8, 40.8], cols: 18,
    base: (h) => (h.country === "North Korea" ? "N" : h.country === "South Korea" ? "S" : h.country === "~sea" ? "W" : "O"),
    post: ({ G, cell, rows, cols }) => {
      const snap = G.map((r) => r.slice());
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const h = cell[r][c], touch = (x) => neighbors(c, r).some(([a, b]) => snap[b] && snap[b][a] === x);
        if (snap[r][c] === "N") G[r][c] = touch("S") ? "z" : h.lat < 38 ? "n" : "N";
        if (snap[r][c] === "S") G[r][c] = touch("N") ? "y" : h.lat > 38 ? "s" : "S";
      }
    },
    layerGrids: ({ G, cell }) => ({ line45: G.map((row, r) => row.map((x, c) => (x === "W" ? "W" : x === "O" ? "O" : cell[r][c].lat >= 38 ? "N" : "S")).join("")) }) },
  s6: { lon: [-2.0, 24.0], lat: [42.8, 53.2], cols: 22,
    base: (h) => ({ France: "F", Luxembourg: "L", Germany: "D", Austria: "A", Hungary: "H", Serbia: "R", "~sea": "W" })[h.country] || "O",
    post: ({ G, nearest }) => { const h = nearest(6.13, 49.7); G[h.r][h.c] = "L"; } },
  s7: { lon: [39.5, 51.0], lat: [37.5, 43.2], cols: 22,
    base: (h) => {
      const kar = [[46.35, 39.4], [46.95, 39.45], [47.25, 39.7], [47.15, 40.2], [46.7, 40.35], [46.35, 40.1], [46.25, 39.7]];
      if (h.country === "Azerbaijan") return h.lon < 46.2 && h.lat < 39.9 ? "x" : pip([h.lon, h.lat], kar) ? "k" : "z";
      return ({ Georgia: "G", Turkey: "T", Armenia: "A", Iran: "I", "~sea": "C" })[h.country] || "O";
    },
    post: ({ G, nearest }) => { const h = nearest(46.75, 39.85); G[h.r][h.c] = "k"; } },
  s8: { lon: [45.2, 49.8], lat: [28.4, 31.1], cols: 18, fine: true,
    base: (h) => {
      const rum = [[47.12, 29.85], [47.68, 29.85], [47.68, 30.8], [47.12, 30.8]];
      const inR = pip([h.lon, h.lat], rum);
      if (h.country === "Iraq") return inR ? "o" : "Q";
      if (h.country === "Kuwait") return inR ? "p" : "W";
      if (h.country === "Saudi Arabia") return "S";
      return h.country === "~sea" ? "G" : "O";
    },
    post: ({ G, nearest }) => {
      if (!G.some((r) => r.includes("p"))) { const h = nearest(47.4, 29.98, (x) => x.country === "Kuwait"); G[h.r][h.c] = "p"; }
      if (!G.some((r) => r.includes("o"))) { const h = nearest(47.4, 30.4, (x) => x.country === "Iraq"); G[h.r][h.c] = "o"; }
    } },
};

const out = {};
for (const [id, spec] of Object.entries(SPECS)) {
  const m = build(spec);
  out[id] = { grid: m.grid, extraGrids: m.extraGrids };
  console.log("==", id, m.cols + "x" + m.rows); console.log(m.grid.join("\n"));
}
fs.writeFileSync("/home/claude/geo/maps.json", JSON.stringify(out));
