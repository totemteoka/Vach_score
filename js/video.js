// Video mô phỏng: dựng trận đấu bằng canvas, góc máy truyền hình. Diễn biến bám theo sự kiện của sim.js.
// Mỗi môn là một generator: yield số giây cần chờ; bóng và người được cập nhật mỗi khung hình.
let V = null; const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), any = a => a[Math.floor(Math.random() * a.length)], hyp = Math.hypot;
const LN = {
  football: { W: 105, H: 68, l: [[[0, 0], [105, 0], [105, 68], [0, 68], [0, 0]], [[52.5, 0], [52.5, 68]], ...[0, 1].flatMap(s => { const f = x => s ? 105 - x : x; return [[[f(0), 13.8], [f(16.5), 13.8], [f(16.5), 54.2], [f(0), 54.2]], [[f(0), 24.8], [f(5.5), 24.8], [f(5.5), 43.2], [f(0), 43.2]]] })], c: [[52.5, 34, 9.15], [11, 34, .3], [94, 34, .3], [52.5, 34, .3]] },
  hockey: { W: 60, H: 30, l: [[[4, 0], [56, 0], [60, 4], [60, 26], [56, 30], [4, 30], [0, 26], [0, 4], [4, 0]]], c: [[30, 15, 4.5, '#2456b8'], [10, 7, 4.5, '#cc3340'], [10, 23, 4.5, '#cc3340'], [50, 7, 4.5, '#cc3340'], [50, 23, 4.5, '#cc3340']], x: [[30, '#cc3340'], [22, '#2456b8'], [38, '#2456b8'], [4, '#cc3340'], [56, '#cc3340']] },
  basketball: { W: 28, H: 15, l: [[[0, 0], [28, 0], [28, 15], [0, 15], [0, 0]], [[14, 0], [14, 15]], ...[0, 1].map(s => { const f = x => s ? 28 - x : x; return [[f(0), 5], [f(5.8), 5], [f(5.8), 10], [f(0), 10]] }), ...[0, 1].map(s => Array.from({ length: 21 }, (_, i) => { const a = -1.4 + 2.8 * i / 20, x = 1.6 + 6.7 * Math.cos(a); return [s ? 28 - x : x, 7.5 + 6.7 * Math.sin(a)] }))], c: [[14, 7.5, 1.8], [5.8, 7.5, 1.8], [22.2, 7.5, 1.8]] },
  amfootball: { W: 110, H: 49, l: [[[0, 0], [110, 0], [110, 49], [0, 49], [0, 0]], ...Array.from({ length: 21 }, (_, i) => [[9 + i * 4.6, 0], [9 + i * 4.6, 49]])], c: [] },
  tennis: { W: 23.8, H: 11, l: [[[0, 0], [23.8, 0], [23.8, 11], [0, 11], [0, 0]], [[0, 1.4], [23.8, 1.4]], [[0, 9.6], [23.8, 9.6]], [[5.5, 1.4], [5.5, 9.6]], [[18.3, 1.4], [18.3, 9.6]], [[5.5, 5.5], [18.3, 5.5]]], c: [] },
  badminton: { W: 13.4, H: 6.1, l: [[[0, 0], [13.4, 0], [13.4, 6.1], [0, 6.1], [0, 0]], [[0, .46], [13.4, .46]], [[0, 5.64], [13.4, 5.64]], [[.76, 0], [.76, 6.1]], [[12.6, 0], [12.6, 6.1]], [[4.7, 0], [4.7, 6.1]], [[8.7, 0], [8.7, 6.1]], [[0, 3.05], [4.7, 3.05]], [[8.7, 3.05], [13.4, 3.05]]], c: [] },
  volleyball: { W: 18, H: 9, l: [[[0, 0], [18, 0], [18, 9], [0, 9], [0, 0]], [[6, 0], [6, 9]], [[12, 0], [12, 9]], [[9, 0], [9, 9]]], c: [] },
  tabletennis: { W: 2.74, H: 1.52, l: [], c: [] }, snooker: { W: 36, H: 18, l: [], c: [] },
  baseball: { W: 100, H: 100, l: [[[50, 92], [0, 42]], [[50, 92], [100, 42]]], c: [] }, esports: { W: 60, H: 40, l: [], c: [] },
};
// máy quay: D khoảng cách, z cao, ly điểm nhìn, v bề ngang nhìn thấy, sc phóng to người
const CM = { football: { D: 62, z: 30, ly: 34, v: 54, sc: 1.9, fl: '#2c7a43', f2: '#328449' }, hockey: { D: 34, z: 19, ly: 15, v: 38, sc: 1.35, fl: '#dce8ee', f2: '#dce8ee', ln: '#cc3340' }, basketball: { D: 19, z: 9, ly: 7, v: 23, sc: 1.05, fl: '#c08347', f2: '#c78b4e' }, amfootball: { D: 58, z: 27, ly: 26, v: 58, sc: 1.45, fl: '#4c7a2c', f2: '#558433' }, tennis: { D: 21, z: 11, ly: 5.2, v: 31, sc: 1.2, fl: '#2f62b0', f2: '#2f62b0', out: '#1c4480' }, badminton: { D: 12, z: 6, ly: 2.6, v: 18, sc: 1, fl: '#177d70', f2: '#177d70', out: '#0b4d45' }, volleyball: { D: 17, z: 8, ly: 3.6, v: 25, sc: 1, fl: '#d0683f', f2: '#d0683f', out: '#2b6d8c' }, tabletennis: { D: 5.5, z: 2.5, ly: .4, v: 6.8, sc: .92, fl: '#8d2f32', f2: '#8d2f32', out: '#8d2f32' }, snooker: { D: 24, z: 27, ly: 9.5, v: 46, sc: 4.6, fl: '#1b7f57', f2: '#1b7f57', out: '#241c1a' }, baseball: { D: 58, z: 27, ly: 66, v: 92, sc: 2.1, fl: '#3b8045', f2: '#438a4d' }, esports: { D: 36, z: 38, ly: 21, v: 62, sc: 1.7, fl: '#2f4a3c', f2: '#2f4a3c', out: '#17131f' } };

const hex = c => { c = c.replace('#', ''); if (c.length === 3) c = c.replace(/./g, '$&$&'); return [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16) || 0) };
const far = (a, b) => { a = hex(a); b = hex(b); return hyp(a[0] - b[0], a[1] - b[1], a[2] - b[2]) > 110 };
function kits(m) { const a = T[m.h], b = T[m.a]; const k = [[a.c1, a.c2], [b.c1, b.c2]]; if (!far(k[0][0], k[1][0])) k[1] = far(k[0][0], b.c2) ? [b.c2, b.c1] : far(k[0][0], '#f4f4f4') ? ['#f4f4f4', '#222222'] : ['#1d1f24', '#ffffff']; return k }
const snapV = (m, i) => { // tỉ số hiện trên hình tại một thời điểm
  if (SP[m.sp].kind === 'sets') { const x = i === undefined ? setAt(m) : script(m)[i], y = i ? script(m)[i - 1] : null, p = y && x.won[0] + x.won[1] > y.won[0] + y.won[1] ? null : x.sets[x.sets.length - 1]; return { h: x.won[0], a: x.won[1], x: p && p.join('-'), c: i === undefined ? clock(m) : L('Xem lại', 'Replay') } }
  if (i === undefined) { const s = score(m); return { h: s.h, a: s.a, c: clock(m) } } let h = 0, a = 0; const S1 = script(m); for (let k = 0; k <= i; k++) if (S1[k].n) S1[k].s ? a += S1[k].n : h += S1[k].n;
  const t = S1[i].t, k = perOf(m, t); return { h, a, c: m.sp === 'football' ? Math.min(90, Math.floor(t) + 1) + (t > 90 ? '+' : '') + "'" : m.sp === 'baseball' ? (S1[i].s ? '▲' : '▼') + (k + 1) : (m.sp === 'hockey' ? 'P' : 'Q') + (k + 1) } };
const hlOf = m => { const S1 = script(m), c = cur(m), o = []; if (SP[m.sp].kind === 'sets') { for (let i = Math.max(1, Math.floor(c) - 5); i <= Math.floor(c); i++) { const x = S1[i], y = S1[i - 1]; o.push([{ k: 'pt', s: x.w, set: x.won[0] + x.won[1] > y.won[0] + y.won[1] }, i]) } } else S1.forEach((e, i) => { if (e.t <= c && (e.n || e.k === 'rc')) o.push([e, i]) }); if (o.length < 2 && ['football', 'hockey'].includes(m.sp)) S1.forEach((e, i) => { if (e.t <= c && ['cor', 'yc', 'pim'].includes(e.k)) o.push([e, i]) }), o.sort((a, b) => a[1] - b[1]), o.splice(0, Math.max(0, o.length - 5)); return m.sp === 'basketball' ? o.slice(-8) : o };

function vidInit(m) {
  const K = kits(m); V = { m, id: m.id, sp: m.sp, F: LN[m.sp], C: { ...CM[m.sp] }, K, P: [], X: [], b: { x: 0, y: 0, z: 0 }, fl: null, o: null, q: [], w: 0, cx: LN[m.sp].W / 2, zm: 1, ex: 0, tm: 0, sb: m.st === 'ns' ? { h: 0, a: 0, c: '' } : snapV(m), ban: '', cap: '', poss: 0, pau: matchMedia('(prefers-reduced-motion:reduce)').matches, hl: 0, snd: 0 };
  V.crowd = Array.from({ length: 2600 }, (_, i) => [rnd(), Math.floor(i / 145), any(['#d8d2c8', '#8b8f98', '#c9b79c', '#5d6470', K[0][0], K[1][0], '#efefef']), rnd()]);
  setupV(); if (m.st === 'ft') playHl(hlOf(m)); else V.g = GEN[m.sp](); 
}
const mkP = (s, i, x, y, o = {}) => { const id = s ? V.m.a : V.m.h, q = T[id].ind ? null : squad(id)[i], p = { s, i, x, y, tx: x, ty: y, bx: x, by: y, ph: rnd(6), sp: 7, no: q ? q.num : '', n: q ? q.n : tn(id), sk: any(['#e8b991', '#c98e63', '#8a5a3a', '#f0c8a4']), hr: any(['#221a16', '#3b2a1e', '#6b4a2a', '#111']), ...o }; V.P.push(p); return p };
const fx = (s, x) => s ? V.F.W - x : x; // toạ độ theo hướng tấn công của mỗi đội
function setupV() {
  V.P = []; V.X = []; const m = V.m, sp = V.sp, { W, H } = V.F;
  if (sp === 'football') for (const s of [0, 1]) {
    const l = lineup(m, s), on = l.xi.slice(), E = m.st === 'live' ? evs(m) : []; E.forEach(e => { if (e.s === s) { const j = on.indexOf(e.k === 'sub' ? e.q : e.p); if (e.k === 'sub' && j >= 0) on[j] = e.p; if (e.k === 'rc' && j >= 0) on[j] = -1 } });
    let k = 0; l.rows.forEach((n, r) => { for (let j = 0; j < n; j++, k++) if (on[k] >= 0) { const x = r ? 19 + (r - 1) / Math.max(1, l.rows.length - 2) * 34 : 4, y = 34 + (j - (n - 1) / 2) * (n > 3 ? 16 : n === 3 ? 19 : 22); mkP(s, on[k], fx(s, x), y, { bx: x, by: y, gk: !r }) } });
  }
  if (sp === 'hockey') for (const s of [0, 1]) [[5.2, 15], [17, 9], [17, 21], [27, 6], [28, 15], [27, 24]].forEach(([x, y], i) => mkP(s, i, fx(s, x), y, { bx: x, by: y, gk: !i, stick: 1 }));
  if (sp === 'basketball') for (const s of [0, 1]) for (let i = 0; i < 5; i++) mkP(s, i, fx(s, 8 + rnd(5)), 2 + i * 2.8, { sp: 8.5 });
  if (sp === 'amfootball') for (const s of [0, 1]) for (let i = 0; i < 11; i++) mkP(s, i, 50 + s * 6, 6 + i * 3.6, { hel: 1 });
  if (sp === 'tennis' || sp === 'badminton') for (const s of [0, 1]) mkP(s, 0, s ? W + (sp === 'tennis' ? .8 : -2.8) : sp === 'tennis' ? -.8 : 2.8, H / 2, { rk: 1, sp: sp === 'tennis' ? 9 : 7 });
  if (sp === 'tabletennis') for (const s of [0, 1]) mkP(s, 0, s ? W + .75 : -.75, H / 2, { rk: 1, sp: 4 });
  if (sp === 'volleyball') for (const s of [0, 1]) [[2, 1.8], [2, 4.5], [2, 7.2], [6.8, 1.8], [6.8, 4.5], [6.8, 7.2]].forEach(([x, y], i) => mkP(s, i, fx(s, x), y, { bx: x, by: y }));
  if (sp === 'esports') for (const s of [0, 1]) for (let i = 0; i < 5; i++) mkP(s, i, fx(s, 8 + i * 3), 6 + i * 7, { hp: 1, hero: 1, sp: 6 });
  if (sp === 'snooker') { mkP(0, 0, -4, 6); mkP(1, 0, W + 4, 6); rack() }
  if (sp !== 'snooker' && sp !== 'esports' && !['tabletennis', 'baseball'].includes(sp)) V.ref = { s: 2, x: W / 2, y: sp === 'football' ? 26 : -.8, tx: W / 2, ty: 26, ph: 0, sp: 6, sk: '#e8b991', hr: '#222', no: '', st: sp !== 'football' };
  V.b = { x: W / 2, y: H / 2, z: 0 }; V.o = null; V.fl = null; V.kick = any([0, 1]);
}
// ---- nguyên liệu chung ----
const team = s => V.P.filter(p => p.s === s && !p.off), near = (a, x, y, f = () => 1) => a.filter(f).sort((p, q) => hyp(p.x - x, p.y - y) - hyp(q.x - x, q.y - y))[0], nmP = p => p ? p.n : '';
const by = (s, i) => V.P.find(p => p.s === s && p.i === i && !p.off);
const say2 = (t, c = '') => { V.ban = t; V.bc = c; V.bt = V.tm + (c === 'goal' ? 4 : 2.4) };
const lock = (p, x, y, sp) => { if (!p) return; p.lk = 1; p.tx = x; p.ty = y; if (sp) p.ls = sp; }, unlock = () => V.P.forEach(p => { p.lk = 0; p.ls = 0; p.up = 0 });
function* fly(x, y, z = 0, sp = 18, h = 0) { const b = V.b, d = Math.max(.12, hyp(x - b.x, y - b.y, (z - b.z)) / sp); V.o = null; V.fl = { x0: b.x, y0: b.y, z0: b.z, x1: x, y1: y, z1: z, t: 0, d, h }; thump(); yield d; V.b.x = x; V.b.y = y; V.b.z = z; V.fl = null }
function own(p) { V.o = p; V.poss = p.s; p.lk = 0; V.cap = p.n && V.sp !== 'esports' ? `${esc(p.n)} · ${esc(tcode(p.s ? V.m.a : V.m.h))}` : '' }
function* done(it) { V.sb = it.sb || V.sb } // cập nhật bảng tỉ số khi pha bóng kết thúc
const pop = () => V.q.shift();

// ---- Bóng đá, khúc côn cầu ----
function shape(dt) {
  const { W, H } = V.F, b = V.b, hk = V.sp === 'hockey', bx = b.x, pr = V.dead ? null : [0, 1].map(s => s !== V.poss ? near(team(s), b.x, b.y, p => !p.gk) : null);
  V.P.forEach((p, k) => {
    if (p.lk || p.off) return; const at = p.s === V.poss, X = fx(p.s, bx); let x, y;
    if (p.gk) { x = p.bx + (X > W * .55 ? 6 * (W / 105) : 0); y = H / 2 + clamp((b.y - H / 2) * .18, -3, 3) }
    else if (V.o === p) { x = Math.min(W - W * .06, fx(p.s, p.x) + 7); y = p.y + Math.sin(V.tm * .9 + k) * 5 }
    else if (pr && pr[p.s] === p) { x = X - 1; y = b.y }
    else { x = p.bx + (X - W / 2) * .52 + (at ? W * .1 : W * .005) + Math.sin(V.tm * .35 + k * 1.7) * W * .025; y = p.by + (b.y - p.by) * (at ? .16 : .3) + Math.cos(V.tm * .4 + k * 2.3) * H * .035; if (!at) x = Math.min(x, W * .5 + 10) }
    p.tx = fx(p.s, clamp(x, 1, W - 2)); p.ty = clamp(y, 1, H - 1);
  });
  if (V.ref && !V.ref.lk && !V.ref.st) { V.ref.tx = b.x - 8; V.ref.ty = clamp(b.y - 9, 6, 60) }
}
function* passTo(p, h = 0, lead = 3, x, y) { const f = p.s ? -1 : 1; x = x ?? clamp(p.x + f * lead, 2, V.F.W - 2); y = y ?? p.y; lock(p, x, y, 9); yield* fly(x, y, 0, V.sp === 'hockey' ? 24 : 19, h); own(p) }
function* gain(s) { if (V.poss === s && V.o) return; const p = near(team(s), V.b.x, V.b.y, p => !p.gk); lock(p, V.b.x, V.b.y, 10); yield .45; own(p) }
function* restart(s, x, y) { V.dead = 1; V.poss = s; unlock(); yield 1.2; V.dead = 0 }
function* kickoff(s) {
  const { W, H } = V.F; V.dead = 1; unlock(); V.o = null; V.b = { x: W / 2, y: H / 2, z: 0 }; V.cap = ''; V.P.forEach(p => lock(p, fx(p.s, Math.min(p.bx, W / 2 - 2)), p.by, 14)); const a = team(s).filter(p => !p.gk).sort((p, q) => q.bx - p.bx); lock(a[0], W / 2 - (s ? -1 : 1), H / 2, 14); lock(a[1], W / 2 - (s ? -5 : 5), H / 2 + 5, 14); yield 2; own(a[0]); unlock(); V.dead = 0; yield .3; yield* passTo(a[1], 0, -3);
}
function* finish(s, p, out) { // dứt điểm: out = goal | save | wide
  const { W, H } = V.F, hk = V.sp === 'hockey', gx = hk ? 56 : 105, gw = hk ? .8 : 3.2, gk = team(1 - s).find(q => q.gk), side = any([-1, 1]), y = H / 2 + side * (out === 'wide' ? gw + rnd(.8, 3) : rnd(.3, .85) * gw), z = hk ? rnd(.1, .9) : out === 'wide' ? rnd(.5, 4) : rnd(.2, 2);
  p.kk = V.tm; if (gk) lock(gk, fx(s, gx - 1), out === 'save' ? y : H / 2 - side * gw * .4, 9), gk.dv = V.tm + .15, gk.ds = out === 'save' ? side : -side; V.shake = out === 'goal' ? V.tm + .5 : 0;
  yield* fly(fx(s, out === 'save' ? gx - 1.2 : gx + (hk ? .8 : 1.6)), y, z, hk ? 34 : 27, .3);
}
function* celebrate(s, p, it) { V.dead = 1; V.ex = V.tm + 5; roar(); yield* done(it); say2(`${L('VÀO!', 'GOAL!')} ${esc(nmP(p))}`, 'goal'); const { W, H } = V.F, cx = fx(s, W * .93), cy = any([.12, .88]) * H; V.P.forEach((q, k) => { if (q.s === s && !q.gk) { lock(q, cx + Math.cos(k * 1.3) * 2.6 * (W / 105 + .4), cy + Math.sin(k * 1.3) * 2, 8); q.up = 1 } }); V.cxl = cx; yield 3.6; V.cxl = null; yield* kickoff(1 - s) }
function* penalty(s, p) { const { H } = V.F; V.dead = 1; unlock(); V.o = null; V.b = { x: fx(s, 94), y: H / 2, z: 0 }; say2(L('Phạt đền', 'Penalty')); V.P.forEach((q, k) => { if (!q.gk) lock(q, fx(s, 82 + k % 5), 12 + (k * 7.7) % 44, 12) }); const gk = team(1 - s).find(q => q.gk); lock(gk, fx(s, 104.3), 34, 9); lock(p, fx(s, 90), 32.5, 13); yield 2.4; lock(p, fx(s, 93.6), 33.8, 7); yield .6 }
function* goalScene(it) {
  const e = it.e, s = e.s, { W, H } = V.F, k = W / 105, os = e.og ? 1 - s : s; let p = by(os, e.p); if (!p || p.gk) p = any(team(os).filter(x => !x.gk)); yield* gain(s);
  if (e.pen) { yield* penalty(s, p); yield* finish(s, p, 'goal'); return yield* celebrate(s, p, it) }
  let q = e.q !== undefined && by(s, e.q); if (!q || q === p || q.gk) q = any(team(s).filter(x => x !== p && !x.gk)); const wy = any([.2, .8]) * H, sx = W * rnd(.86, .92), sy = H * rnd(.42, .58);
  if (fx(s, V.b.x) < W * .5 && V.o !== q) { const r = any(team(s).filter(x => x !== p && x !== q && !x.gk)); yield* passTo(r, 0, 0, fx(s, W * .55), H * rnd(.35, .65)); yield .3 }
  if (V.o !== q) yield* passTo(q, 2 * k, 0, fx(s, W * .77), wy); lock(p, fx(s, sx - 9 * k), sy, 10); lock(q, fx(s, W * .85), wy, 8); yield .8;
  if (e.og) { const d = p; lock(d, fx(s, W * .94), H / 2 + 2, 10); yield .3; yield* fly(fx(s, W * .94), H / 2 + 2, .8, 20, 1.5 * k); yield* finish(s, d, 'goal'); return yield* celebrate(s, d, it) }
  yield* passTo(p, any([0, 4 * k]), 0, fx(s, sx), sy); yield .18; yield* finish(s, p, 'goal'); yield* celebrate(s, p, it);
}
function* cornerScene(s) {
  const { W, H } = V.F, y = any([.3, H - .3]), a = team(s).filter(p => !p.gk), t = a[Math.floor(rnd(a.length))]; V.dead = 1; V.o = null; V.cap = ''; say2(`${L('Phạt góc', 'Corner')}: ${esc(tn(s ? V.m.a : V.m.h))}`); yield* fly(fx(s, W + .5), y, 0, 26); V.b.x = fx(s, W - .3); lock(t, fx(s, W + .4), y + (y < 9 ? -1.2 : 1.2), 14);
  V.P.forEach((q, k) => { if (q !== t && !q.gk && (q.s !== s || q.bx > 20)) lock(q, fx(s, 91 + (k * .618) % 1 * 11), 25.5 + (k * .755) % 1 * 18, 12) }); yield 2.2; t.kk = V.tm; const h = a.filter(x => x !== t).sort((p, q) => hyp(p.x - fx(s, 98), p.y - 33) - hyp(q.x - fx(s, 98), q.y - 33))[0]; yield* fly(h.x, h.y, 1.9, 21, 5); h.jp = V.tm;
  if (rnd() < .4) { yield* finish(s, h, 'wide'); say2(L('Đánh đầu ra ngoài', 'Header goes wide')); yield 1; yield* goalKick(1 - s) } else { const d = near(team(1 - s), h.x, h.y); d.jp = V.tm; yield* fly(fx(s, W * .72), H * rnd(.25, .75), 0, 18, 4); V.dead = 0; unlock(); yield* gain(any([0, 1])) }
}
function* goalKick(s) { const gk = team(s).find(p => p.gk); V.dead = 1; V.poss = s; unlock(); V.o = null; V.cap = ''; V.b = { x: fx(s, V.F.W * .05), y: V.F.H / 2, z: 0 }; yield 1.3; V.dead = 0; own(gk); yield .4; const p = any(team(s).filter(p => !p.gk)); yield* passTo(p, p.bx > V.F.W * .3 ? 7 * V.F.W / 105 : 0, 4) }
function* cardScene(it) {
  const { k, s, p: i } = it.e; let p = by(s, i) || any(team(s).filter(x => !x.gk)); yield* gain(1 - s); lock(p, V.b.x, V.b.y, 11); yield .7; const v = V.o; if (v) v.dn = V.tm; V.o = null; V.dead = 1; whis(); V.P.forEach(q => { if (!q.lk) lock(q, q.x, q.y) }); lock(p, V.b.x + 1.8, V.b.y + 1); if (V.ref) { V.ref.lk = 1; V.ref.tx = V.b.x + 3.4; V.ref.ty = V.b.y + .6; V.ref.ls = 11 } yield 1.4;
  if (V.ref) V.ref.cd = k === 'rc' ? '#e0281c' : '#ffd21f'; say2(`${k === 'pim' ? L('Phạt 2 phút', '2 min penalty') : k === 'yc' ? L('Thẻ vàng', 'Yellow card') : L('Thẻ đỏ', 'Red card')}: ${esc(nmP(p))}`); yield* done(it); yield 1.8; if (V.ref) { V.ref.cd = 0; V.ref.lk = 0; V.ref.ls = 0 } if (k !== 'yc') { lock(p, p.x, V.F.H + 3, 8); yield 1; if (k === 'rc') p.off = 1 } V.dead = 0; unlock(); if (v) own(v);
}
function* field() {
  yield* kickoff(V.kick);
  for (; ;) {
    const it = V.hl ? null : pop();
    if (it) {
      const k = it.e.k; unlock(); if (k === 'goal' || k === 'pts') yield* goalScene(it); else if (k === 'cor') yield* cornerScene(it.e.s); else if (k === 'yc' || k === 'rc' || k === 'pim') yield* cardScene(it);
      else if (k === 'sub') { const p = by(it.e.s, it.e.q), q = squad(it.e.s ? V.m.a : V.m.h)[it.e.p]; if (p && q) { p.i = it.e.p; p.n = q.n; p.no = q.num; say2(`${ic('swap')} ${esc(q.n)} ${L('vào sân', 'comes on')}`) } }
      else if (k === 'miss') { const p = by(it.e.s, it.e.p) || team(it.e.s)[9]; yield* penalty(it.e.s, p); yield* finish(it.e.s, p, 'wide'); say2(L('Đá hỏng phạt đền!', 'Penalty missed!')); yield 1.5; yield* goalKick(1 - it.e.s) } else if (k === 'var') { V.dead = 1; say2(L('VAR đang kiểm tra', 'VAR check')); yield 2.5; V.dead = 0 }
      else if (k === 'ht') { V.dead = 1; V.o = null; V.P.forEach((q, i) => lock(q, 50 + i % 6, -4, 5)); say2(L('Hết hiệp 1', 'Half-time')); V.stop = L('Nghỉ giữa giờ', 'Half-time'); while (!V.q.length) yield .5 } else if (k === 'h2') { V.stop = ''; yield* kickoff(1 - V.kick) } else if (k === 'ft') return yield* over();
      V.sb = it.sb || V.sb; continue;
    }
    if (!V.o) yield* gain(V.poss); const o = V.o, s = o.s, { W, H } = V.F, X = fx(s, o.x); yield rnd(.35, 1.1); if (V.q.length) continue;
    if (X > W * .78 && rnd() < .16) { const w = rnd() < .5 ? 'save' : 'wide'; yield* finish(s, o, w); say2(w === 'save' ? L('Thủ môn cản phá!', 'Saved!') : L('Sút ra ngoài', 'Off target')); yield .9; yield* goalKick(1 - s); continue }
    const c = team(s).filter(p => p !== o && (!p.gk || rnd() < .15)).map(p => { const d = hyp(p.x - o.x, p.y - o.y) * 105 / W, g = (fx(s, p.x) - X) * 105 / W, r = near(team(1 - s), p.x, p.y); return [p, (d < 6 || d > 42 ? 0 : 1) * Math.exp(g * .035) * (.3 + Math.min(1, hyp(r.x - p.x, r.y - p.y) / 6)) * rnd(.3, 1)] }).sort((a, b) => b[1] - a[1])[0][0], long = hyp(c.x - o.x, c.y - o.y) > W * .27; o.kk = V.tm;
    if (rnd() < (X > W * .7 ? .3 : .11)) { const d = near(team(1 - s), c.x, c.y); lock(d, c.x, c.y, 10); yield* fly(c.x, c.y, 0, 18, long ? 4 * W / 105 : 0); own(d) } else yield* passTo(c, long ? 5 * W / 105 : 0, 3 * W / 105);
  }
}
function* over() { V.stop = L('Kết thúc', 'Full time'); V.dead = 1; V.o = null; for (; ;) yield 1 }

// ---- Bóng rổ ----
function* hoops() {
  const SPOT = [[19, 7.5], [22, 1.8], [22, 13.2], [25.5, 5], [24.5, 10.5]]; let s = V.kick; V.b = { x: 14, y: 7.5, z: 1 };
  const set = s => { V.poss = s; const A = team(s), D = team(1 - s); A.forEach((p, k) => { if (!p.lk) { p.tx = fx(s, SPOT[k][0] + Math.sin(V.tm + k * 2) * .9); p.ty = SPOT[k][1] + Math.cos(V.tm * .8 + k) * .8 } }); D.forEach((p, k) => { const a = A[k]; p.tx = a.tx + (fx(s, 26.4) - a.tx) * .25; p.ty = a.ty + (7.5 - a.ty) * .25 }) }; V.setf = () => set(V.poss);
  own(team(s)[0]); yield 1;
  for (; ;) {
    const it = V.hl ? null : pop();
    if (it && 'ht h2 start'.includes(it.e.k)) continue; if (it && it.e.k === 'ft') return yield* over();
    if (!it) { if (V.q.length) continue; const a = V.o || team(s)[0], c = any(team(s).filter(p => p !== a)); yield rnd(.5, .9); a.kk = V.tm; yield* fly(c.x, c.y, 1.3, 13, .3); own(c); continue }
    const e = it.e; if (e.s !== s || !V.o) { s = e.s; own(team(s)[0]); yield 1.1 } const p = by(s, e.p % 5) || team(s)[0]; if (V.o !== p) { yield* fly(p.x, p.y, 1.3, 14, .3); own(p) } const q = squad(s ? V.m.a : V.m.h)[e.p]; if (q) { p.n = q.n; p.no = q.num }
    if (e.k === 'to' || e.k === 'foul') { say2(`${e.k === 'to' ? L('Mất bóng', 'Turnover') : L('Phạm lỗi', 'Foul')}: ${esc(p.n)}`); s = e.k === 'to' ? 1 - s : s; if (e.k === 'to') own(near(team(s), V.b.x, V.b.y)); yield .5; V.sb = it.sb || V.sb; continue }
    const r = e.n === 3 ? 7.4 : e.n === 1 ? 4.2 : any([1.3, 1.6, 3.5]), a = e.n === 1 ? 0 : rnd(-.9, .9); lock(p, fx(s, 26.4 - r * Math.cos(a)), 7.5 + r * Math.sin(a), 11); yield .55; p.jp = V.tm; yield .22; V.b.z = 2.4; yield* fly(fx(s, 26.4), 7.5, 3.05, 11, r > 3 ? 1.6 : .4);
    if (e.n) { V.ex = V.tm + 1.2; roar(.4); V.sb = it.sb || V.sb; say2(`+${e.n} ${esc(p.n)}`, e.n === 3 ? 'goal' : ''); yield* fly(fx(s, 26.4), 7.5, .3, 7); p.lk = 0; s = 1 - s; own(team(s)[0]); yield .5 } else { const rs = e.rs ?? 1 - s, b = team(rs)[any([3, 4])]; lock(b, fx(s, 24.8), rnd(5.5, 9.5), 10); b.jp = V.tm + .3; yield* fly(fx(s, 24.8), b.ty, 2, 6, .8); p.lk = 0; V.sb = it.sb || V.sb; s = rs; own(b); yield .3 }
  }
}
// ---- Bóng bầu dục ----
function* grid() {
  let s = V.kick, y0 = 40; const line = (s, L0) => { team(s).forEach((p, k) => lock(p, fx(s, k < 5 ? L0 - .8 : k === 5 ? L0 - 5 : k === 6 ? L0 - 7.5 : L0 - 1.2), k < 5 ? 20 + k * 2.2 : k === 5 || k === 6 ? 24.5 + (k - 5) * 2 : [5, 11, 38, 44][k - 7], 13)); team(1 - s).forEach((p, k) => lock(p, fx(s, k < 5 ? L0 + .9 : L0 + 6 + (k % 3) * 4), k < 5 ? 20 + k * 2.2 : 4 + (k - 5) * 8.2, 13)) };
  for (; ;) {
    const it = V.hl ? null : pop(); if (it && it.e.k === 'ft') return yield* over(); if (it && it.e.n && it.e.s !== s) { s = it.e.s; y0 = rnd(50, 80) } if (it?.e.n) y0 = Math.max(y0, it.e.n === 3 ? 76 : 62); V.o = null; V.dead = 1; V.poss = s; V.b = { x: fx(s, y0), y: 24.4, z: .2 }; line(s, y0); yield 1.9; const A = team(s), Dn = team(1 - s), qb = A[5]; yield* fly(fx(s, y0 - 5), 24.5, 1.2, 20); own(qb);
    const nm = i => squad(s ? V.m.a : V.m.h)[i]?.n || qb.n;
    if (it?.e.n === 3) { yield .3; yield* fly(fx(s, 110), 24.5 + rnd(-1.5, 1.5), 7, 24, 7); V.sb = it.sb || V.sb; roar(.6); V.ex = V.tm + 2; say2('Field goal +3', 'goal'); yield 2.2; s = 1 - s; y0 = 30; continue }
    const w = A[7 + Math.floor(rnd(4))], g = it?.e.n ? 104 : Math.min(98, y0 + rnd(3, 16)), air = it?.e.n || rnd() < .6, c = air ? w : A[6]; if (it?.e.n) c.n = nm(it.e.p); lock(qb, fx(s, y0 - 7), 24, 5); Dn.forEach((p, k) => lock(p, fx(s, k < 5 ? y0 - 3 : g + 1), k < 5 ? 20 + k * 2 : c.y + (k - 7) * 2.4, k < 5 ? 1.6 : it?.e.n ? 6 : 8)); lock(c, fx(s, air ? (y0 + g) / 2 + 3 : y0 + 2), air ? clamp(c.y + rnd(-6, 6), 4, 45) : 25, 9.5); yield 1.2;
    if (air) { qb.kk = V.tm; yield* fly(c.tx, c.ty, 1.4, 21, 4) } own(c); lock(c, fx(s, g), clamp(c.ty + rnd(-4, 4), 4, 45), 9.5); yield Math.min(3.5, Math.abs(g - fx(s, c.x)) / 9.5);
    if (it?.e.n) { V.sb = it.sb || V.sb; roar(); V.ex = V.tm + 3; say2(`TOUCHDOWN! ${esc(c.n)}`, 'goal'); A.forEach((p, k) => { if (k > 4) { lock(p, c.x + Math.cos(k) * 2, c.y + Math.sin(k) * 2, 9); p.up = 1 } }); yield 3; unlock(); s = 1 - s; y0 = 30 } else { c.dn = V.tm; near(Dn, c.x, c.y).dn = V.tm; say2(`${L('Tiến', 'Gain of')} ${Math.round((g - y0) / .92)} yard`); y0 = g; yield .9; if (rnd() < .18 || y0 > 94) { s = 1 - s; y0 = clamp(110 - y0, 25, 60) } } V.sb = it?.sb || V.sb;
  }
}
// ---- Môn có lưới ----
function* net() {
  const sp = V.sp, { W, H } = V.F, N = W / 2, tt = sp === 'tabletennis', bd = sp === 'badminton', vb = sp === 'volleyball', z0 = tt ? .78 : 0, hz = tt ? 1.05 : bd ? 1.9 : vb ? 2 : 1, home = s => fx(s, tt ? -.75 : bd ? 2.9 : -.8); let s = V.kick, n = 0;
  const back = () => V.P.forEach(p => { if (vb) lock(p, fx(p.s, p.bx), p.by, 5) });
  function* cross(to, win) { // đánh sang sân to; win: đối thủ không đỡ được
    const d = tt ? rnd(.25, 1.2) : bd ? rnd(1, 6) : vb ? rnd(1.5, 7) : rnd(1, 6.5), x = fx(to, d), y = win ? any([.08, .92]) * H : H * rnd(.18, .82), p = vb ? near(team(to), x, y) : team(to)[0], smash = win || rnd() < .25;
    if (!win) lock(p, tt ? home(to) : bd || vb ? x + (to ? .3 : -.3) : fx(to, -.8), y, tt ? 4 : 9); else lock(p, tt ? home(to) : p.x + (x - p.x) * .3, p.y + (y - p.y) * .45, 5);
    if (bd || vb) yield* fly(x, y, win ? 0 : hz * .75, bd ? smash ? 17 : 8 : smash ? 15 : 9, smash ? .5 : bd ? 3.4 : 2.4); else { yield* fly(x, y, z0, tt ? 5.2 : 21, tt ? .16 : .9); if (!win) { yield* fly(tt ? home(to) : fx(to, -.8), y, hz, tt ? 5 : 17, tt ? .1 : .35) } else yield* fly(tt ? fx(to, -2.2) : fx(to, -5), y + (y - H / 2) * .4, tt ? .2 : .6, tt ? 5.5 : 18, .4) }
    if (win && (bd || vb)) { yield* fly(x + (to ? 1 : -1) * (vb ? 2.5 : .4), y, 0, vb ? 9 : 3, vb ? 1 : .1) } return p;
  }
  for (; ;) {
    V.o = null; V.poss = s; back(); V.P.forEach(p => { if (!vb) lock(p, home(p.s), H * (.5 + (p.s === s ? .18 : -.12)), tt ? 3 : 7) }); let p = vb ? team(s)[0] : team(s)[0]; if (vb) lock(p, fx(s, -.6), 4.5, 7); yield vb ? .8 : .6; V.b = { x: p.x, y: p.y, z: hz }; V.cap = `${L('Giao bóng', 'Serve')}: ${esc(vb ? tcode(s ? V.m.a : V.m.h) : p.n)}`; yield .4; n = 0;
    for (; ;) {
      while (V.q[0] && 'start ht h2'.includes(V.q[0].e.k)) V.q.shift(); while (V.q.length > 1 && V.q[1].e.k !== 'ft') V.q.shift(); const it = !V.hl && V.q[0]; if (it?.e.k === 'ft') return yield* over(); p.kk = V.tm; const me = p.s, win = it && n > 0 && it.e.s === me; if (win) V.q.shift();
      if (vb && n > 0) { const st = near(team(me), fx(me, 7.6), 4.5, q => q !== p); lock(st, fx(me, 7.6), 4.8, 7); yield* fly(fx(me, 7.6), 4.8, 2.3, 8, 1.6); const sk = near(team(me), fx(me, 7.4), any([1.5, 7.5]), q => q !== st); lock(sk, fx(me, 8), sk.y, 6); yield* fly(fx(me, 8.1), sk.y, 3, 7, 1); sk.jp = V.tm - .12; sk.kk = V.tm; team(1 - me).filter(q => q.bx > 6).slice(0, 2).forEach(q => { q.jp = V.tm; lock(q, fx(1 - me, 8.4), sk.y + (q.i % 2 ? .5 : -.5), 6) }) }
      const q = yield* cross(1 - me, win); n++;
      if (win) { V.sb = it.sb || V.sb; V.ex = V.tm + 1.2; roar(it.e.set ? 1 : .35); const w = me ? V.m.a : V.m.h; say2(it.e.set ? `${L('Thắng set', 'Set')}: ${esc(tn(w))}` : `${L('Điểm', 'Point')}: ${esc(tn(w))}`, it.e.set ? 'goal' : ''); team(me).forEach(p => p.up = 1); yield it.e.set ? 2 : .8; unlock(); s = me; break }
      p = q; V.poss = p.s; V.cap = '';
    }
  }
}
// ---- Bóng chày ----
function* ballpark() {
  const B = [[50, 92], [67.500, 74.500], [50, 57], [32.500, 74.500]], FP = [[50, 74.500], [50, 95], [66, 70], [57, 60], [43, 60], [34, 70], [24, 34], [50, 22], [76, 34]]; let s = -1;
  const swap = x => { s = x; V.P = []; FP.forEach(([a, b], i) => mkP(1 - s, i, a, b, { hb: [a, b], cap: 1 })); V.bt1 = mkP(s, 0, 48.700, 91.500, { bat: 1, cap: 1 }); V.rn = [] };
  const go = function* (p, a, b) { for (let i = a; i <= b; i++) { const [x, y] = B[i % 4]; lock(p, x, y, 11); yield Math.max(.2, hyp(p.x - x, p.y - y) / 11) } };
  for (; ;) {
    const it = V.hl ? null : pop(); if (it?.e.k === 'ft') return yield* over(); const top = V.hl ? s : cur(V.m) % 6 < 3 ? 1 : 0, want = it?.e.n ? it.e.s : top; if (want !== s) { swap(want); yield .6 }
    V.P.forEach(p => { if (p.hb) lock(p, ...p.hb, 8) }); const bt = V.bt1, q = squad(s ? V.m.a : V.m.h); if (it?.e.n && q[it.e.p]) { bt.n = q[it.e.p].n; bt.no = q[it.e.p].num } bt.off = 0; bt.x = bt.tx = 48.700; bt.y = bt.ty = 91.500; bt.run = 0; if (it?.e.n && it.e.n < 3 && !V.rn.length) { const r = mkP(s, 5, 32.500, 74.500, { cap: 1 }); V.rn = [r] }
    V.b = { x: 50, y: 74.500, z: 1.6 }; V.o = null; V.cap = `${L('Đánh', 'At bat')}: ${esc(bt.n)}`; yield 1; V.P[0].kk = V.tm; yield* fly(50, 91.500, .9, 30, .4); bt.kk = V.tm; const e = it?.e;
    if (e?.n) {
      const hr = e.n > 1, x = hr ? rnd(25, 75) : any([rnd(20, 35), rnd(65, 80)]); V.cxl = 50; if (hr) { yield* fly(x, -6, 8, 40, 22); V.sb = it.sb || V.sb; say2(`HOME RUN! ${esc(bt.n)}`, 'goal'); roar(); V.ex = V.tm + 4; bt.run = 1; V.rn.forEach(r => lock(r, 50, 92, 11)); yield* go(bt, 1, 4) } else { bt.run = 1; lock(bt, ...B[1], 9); V.rn.forEach(r => lock(r, 50, 92, 9)); const f = near(team(1 - s), x, 36); lock(f, x, 36, 9); yield* fly(x, 36, .2, 32, 5); V.b.z = 1.2; yield .3; yield* fly(...B[2], 1.3, 30, 2); V.sb = it.sb || V.sb; say2(`+1 ${esc(tn(s ? V.m.a : V.m.h))}`, 'goal'); roar(.6); yield 1.4 } V.rn.forEach(r => r.off = 1); V.rn = []; V.P = V.P.filter(p => !p.off); V.cxl = null
    } else { const r = rnd(); if (r < .6) { yield* fly(50, 95, .8, 26); say2(any(['Strike', 'Ball'])); yield .6 } else { const x = rnd(22, 78), y = rnd(22, 62), f = near(team(1 - s), x, y); lock(f, x, y, 10); lock(bt, ...B[1], 8); bt.run = 1; yield* fly(x, y, 1.5, 24, 14); say2(`${L('Bắt bóng, out', 'Caught, out')}: ${esc(f.n)}`); yield 1.2 } } V.sb = it?.sb || V.sb;
  }
}
// ---- Snooker ----
const PK = [[0, 0], [18, -.3], [36, 0], [0, 18], [18, 18.3], [36, 18]];
function rack() { const b = []; for (let r = 0; r < 5; r++) for (let k = 0; k <= r; k++) b.push({ x: 27 + r * .95, y: 9 + (k - r / 2) * 1.05, c: '#c8231c' }); [[7.500, 6, '#f2d21b'], [7.500, 12, '#1d7a3a'], [7.500, 9, '#7a4a20'], [18, 9, '#1f5fd0'], [25.500, 9, '#f08fb0'], [32.500, 9, '#151515']].forEach(([x, y, c]) => b.push({ x, y, c, sx: x, sy: y })); V.X = b; V.wb = { x: 6, y: 10.500 } }
function* cue() {
  const move = function* (b, x, y, d) { b.mv = { x0: b.x, y0: b.y, x1: x, y1: y, t: 0, d }; yield d; b.x = x; b.y = y; b.mv = null };
  for (; ;) {
    while (V.q.length > 2) V.q.shift(); const it = V.hl ? null : pop(); if (it?.e.k === 'ft') return yield* over(); if (it && it.e.k !== 'pt') continue; const s = it ? it.e.s : V.poss, pl1 = V.P[s]; V.poss = s; V.cap = `${esc(pl1.n)} ${L('đang đánh', 'at the table')}`; lock(V.P[1 - s], fx(1 - s, -6), 4, 9);
    for (let k = 0; k < (it ? 2 : 1); k++) {
      const pot = !!it, R1 = V.X.filter(b => !b.sx); if (R1.length < 2) rack(); const w = V.wb, C = (k % 2 ? V.X.filter(b => b.sx) : V.X.filter(b => !b.sx)).map(b => { const p = PK.slice().sort((a, c) => hyp(a[0] - b.x, a[1] - b.y) - hyp(c[0] - b.x, c[1] - b.y))[0]; return [b, p, hyp(p[0] - b.x, p[1] - b.y) + rnd(5)] }).sort((a, b) => a[2] - b[2]), [b, p] = C[0], d = hyp(b.x - w.x, b.y - w.y) || 1, ux = (b.x - w.x) / d, uy = (b.y - w.y) / d;
      lock(pl1, clamp(w.x - ux * 7, -4, 40), uy > 0 ? -2.500 : 21, 16); V.cue = [w.x - ux, w.y - uy, w.x - ux * 13, w.y - uy * 13]; yield 1; thump(); V.cue = null; yield* move(w, b.x - ux * .9, b.y - uy * .9, d / 26 + .1); thump();
      if (pot) { const g = move(b, ...p, hyp(p[0] - b.x, p[1] - b.y) / 20 + .15); yield g.next().value; b.mv = null; if (b.sx) { b.x = b.sx; b.y = b.sy } else V.X.splice(V.X.indexOf(b), 1); roar(.2) } else { b.mv = { x0: b.x, y0: b.y, x1: clamp(b.x + ux * 5, 1, 35), y1: clamp(b.y + uy * 5, 1, 17), t: 0, d: .7 }; }
      yield* move(w, clamp(w.x + rnd(-6, 6), 2, 34), clamp(w.y + rnd(-5, 5), 2, 16), .7); if (b.mv) { b.x = b.mv.x1; b.y = b.mv.y1; b.mv = null }
    }
    if (it) { V.sb = it.sb || V.sb; say2(it.e.set ? `${L('Thắng frame', 'Frame')}: ${esc(pl1.n)}` : `${L('Ghi điểm', 'Scores')}: ${esc(pl1.n)}`, it.e.set ? 'goal' : ''); V.ex = V.tm + 1 } yield .8;
  }
}
// ---- Esports ----
function* arena() {
  V.sh = []; V.setf = () => V.P.forEach((p, k) => { if (p.lk || p.off) return; const t = V.tm * .35 + k * 1.3; p.tx = fx(p.s, 24 + Math.sin(t) * 7); p.ty = [6, 13, 20, 27, 34][p.i] + Math.cos(t * 1.4) * 3 });
  const shot = (a, b, c) => V.sh.push({ x0: a.x, y0: a.y, b, t: 0, c: c || V.K[a.s][0] });
  for (; ;) {
    while (V.q.length > 2) V.q.shift(); const it = V.hl ? null : pop(); if (it?.e.k === 'ft') return yield* over();
    if (it?.e.k === 'pt') { const s = it.e.s, v = any(team(1 - s)), A = team(s).sort((a, b) => hyp(a.x - v.x, a.y - v.y) - hyp(b.x - v.x, b.y - v.y)).slice(0, 3); lock(v, v.x, v.y); A.forEach((a, k) => lock(a, v.x + (s ? 5 : -5), v.y + (k - 1) * 3, 13)); yield .5; for (let i = 0; i < 4; i++) { shot(A[i % A.length], v); v.hp = Math.max(0, .75 - i * .25); yield .22 } v.off = 1; v.die = V.tm; V.sb = it.sb || V.sb; V.ex = V.tm + 1; roar(it.e.set ? 1 : .3); say2(it.e.set ? `${L('Thắng map', 'Map won')}: ${esc(tn(s ? V.m.a : V.m.h))}` : `${esc(A[0].n)} ${L('hạ', 'kills')} ${esc(v.n)}`, it.e.set ? 'goal' : ''); unlock(); v.back = V.tm + 3 }
    else { const a = any(team(any([0, 1]))), b = a && near(team(1 - a.s), a.x, a.y); if (b) { shot(a, b); b.hp = Math.max(.35, b.hp - .12) } } V.P.forEach(p => { if (p.off && p.back < V.tm) { p.off = 0; p.hp = 1; p.x = fx(p.s, 4); p.y = 20 } else p.hp = Math.min(1, p.hp + .03) }); yield .45;
  }
}
const GEN = { football: field, hockey: field, basketball: hoops, amfootball: grid, tennis: net, badminton: net, volleyball: net, tabletennis: net, baseball: ballpark, snooker: cue, esports: arena };

// ---- Xem lại các pha chính ----
function playHl(list) {
  if (!list.length) { V.g = over(); return } V.hl = 1; V.stop = ''; V.end = 0; V.q = []; const m = V.m, sp = m.sp; setupV(); V.dead = 0; V.cue = null; V.sh = []; V.cxl = null; V.ban = ''; V.hn = list.length; V.hi = 0; V.pau = false;
  V.g = (function* () {
    const g0 = GEN[sp];
    if (sp === 'football' || sp === 'hockey') for (const [e, i] of list) { V.hi++; unlock(); V.dead = 0; const s0 = snapV(m, i), h = { ...s0 }; if (e.n) h[e.s ? 'a' : 'h'] -= e.n; V.sb = h; V.P.forEach(p => { p.off = 0; p.x = fx(p.s, p.bx + (p.s === e.s ? 18 : 0) * V.F.W / 105); p.y = p.by }); const c = any(team(e.s).filter(p => !p.gk)); V.b = { x: fx(e.s, V.F.W * .5), y: rnd(.35, .65) * V.F.H, z: 0 }; c.x = V.b.x; c.y = V.b.y; own(c); V.cx = V.b.x; yield .7; const w = e.n ? goalScene({ e, sb: s0 }) : cardScene({ e, sb: s0 }); for (; ;) { const r = w.next(); if (r.done || (e.n && V.dead && V.b.x === V.F.W / 2)) break; yield r.value } V.ban = '' }
    else { const it = list.map(([e, i]) => ({ e, sb: snapV(m, i) })), f = list[0][1]; V.sb = snapV(m, Math.max(SP[sp].kind === 'sets' ? 0 : 0, SP[sp].kind === 'sets' ? f - 1 : f)); if (list[0][0].n) V.sb[list[0][0].s ? 'a' : 'h'] -= list[0][0].n; V.hl = 0; V.hq = 1; const w = g0(); let nx = 0; for (; ;) { if (!V.q.length && nx < it.length) { V.q.push(it[nx++]); V.hi = nx } else if (!V.q.length && nx >= it.length) { let t = 0; while (t < 5) { const r = w.next(); if (r.done) break; const d = r.value || .02; t += d; yield d } break } const r = w.next(); if (r.done) break; yield r.value } }
    V.hl = V.hq = 0; vidLive();
  })(); V.w = 0;
}
function vidLive() { const m = V.m; V.hl = V.hq = 0; V.q = []; V.cxl = null; V.cap = ''; V.setf = null; V.cue = null; setupV(); V.dead = 0; V.sb = snapV(m); V.stop = m.ht ? L('Nghỉ giữa giờ', 'Half-time') : ''; V.w = 0; if (m.st === 'ft') { V.g = over(); V.end = 1 } else V.g = m.ht ? (function* () { V.dead = 1; while (V.m.ht) yield .5; V.stop = ''; V.q = V.q.filter(x => x.e.k !== 'h2'); yield* GEN[m.sp]() })() : GEN[m.sp]() }
function vidEv(m, ev) { if (!V || V.id !== m.id || V.hl || V.hq || !$('#vid')) return; const sb = m.st === 'ns' ? null : snapV(m); ev.forEach(e => V.q.push({ e, sb })); if (V.q.length > 4) { const big = V.q.filter(x => x.e.n || 'ht h2 ft rc'.includes(x.e.k)); V.q = (big.length ? big : V.q).slice(-3) } if (!ev.length && !V.q.length && V.sb && sb && m.sp !== 'snooker') V.sb = { ...V.sb, c: sb.c } }

// ---- Vẽ ----
let G, cw = 0, chh = 0, pc = {};
function camV() { const C = V.C, p = Math.atan(C.z / C.D), d0 = hyp(C.z, C.D); pc = { x: V.cx, y: C.ly + C.D, z: C.z, c: Math.cos(p), s: Math.sin(p), F: cw * d0 / (C.v * V.zm) } }
const pj = (x, y, z = 0) => { const dy = y - pc.y, dz = z - pc.z, d = Math.max(.6, -dy * pc.c - dz * pc.s), k = pc.F / d; return [cw / 2 + (x - pc.x) * k, chh * .52 - (-dy * pc.s + dz * pc.c) * k, k] };
const poly = (a, f, st, w) => { G.beginPath(); a.forEach((p, i) => { const q = pj(...p); i ? G.lineTo(q[0], q[1]) : G.moveTo(q[0], q[1]) }); if (f) { G.fillStyle = f; G.fill() } if (st) { G.strokeStyle = st; G.lineWidth = w; G.stroke() } };
const box = (x0, y0, x1, y1, z, f, st, w) => poly([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], [x0, y0, z]], f, st, w);
const circ = (x, y, r, f, st, w, z = 0) => poly(Array.from({ length: 33 }, (_, i) => [x + r * Math.cos(i * Math.PI / 16), y + r * Math.sin(i * Math.PI / 16), z]), f, st, w);
function man(p) {
  const C = V.C, [x, y, k0] = pj(p.x, p.y), k = k0 * C.sc, K = p.s === 2 ? ['#f3e13a', '#111'] : p.gk ? [p.s ? '#f59a23' : '#38c6b0', '#111'] : V.K[p.s]; if (x < -40 || x > cw + 40) return;
  const v = p.v || 0, ru = Math.min(1, v / 4), sw = Math.sin(p.ph) * .34 * ru, t = V.tm, jump = p.jp && t > p.jp && t - p.jp < .6 ? Math.sin((t - p.jp) / .6 * Math.PI) * .75 : p.up ? Math.abs(Math.sin(t * 6 + p.ph)) * .25 : 0, kick = p.kk && t - p.kk < .35 ? Math.sin((t - p.kk) / .35 * Math.PI) : 0, down = p.dn && t - p.dn < 1.8, dive = p.dv && t > p.dv && t - p.dv < 1 ? Math.sin(Math.min(1, (t - p.dv) / .7) * Math.PI) : 0;
  G.fillStyle = 'rgba(0,0,0,.26)'; G.beginPath(); G.ellipse(x, y, .42 * k, .15 * k, 0, 0, 7); G.fill(); G.save(); G.translate(x, y - jump * k); if (down) G.rotate(1.35); if (dive) { G.translate(0, -.5 * k * dive); G.rotate((p.ds || 1) * .5 * dive) } G.scale(k, k); const f = p.fc || 1; G.lineCap = 'round';
  if (p.hero) { G.fillStyle = K[0]; G.beginPath(); G.moveTo(-.55, 0); G.lineTo(-.35, -1.15); G.lineTo(.35, -1.15); G.lineTo(.55, 0); G.fill(); G.strokeStyle = '#fff9'; G.lineWidth = .07; G.stroke() }
  else { G.strokeStyle = p.sk; G.lineWidth = .15; G.beginPath(); G.moveTo(-.09, -.8); G.lineTo(-.1 + sw, -.06); G.moveTo(.09, -.8); G.lineTo(.1 - sw + kick * .5 * f, -.06 - kick * .3); G.stroke(); G.strokeStyle = K[0]; G.lineWidth = .17; G.beginPath(); G.moveTo(-.1 + sw * .6, -.36); G.lineTo(-.1 + sw, -.1); G.moveTo(.1 - sw * .6 + kick * .3 * f, -.36 - kick * .12); G.lineTo(.1 - sw + kick * .5 * f, -.1 - kick * .3); G.stroke(); G.fillStyle = K[1]; G.fillRect(-.21, -.95, .42, .33) }
  const arm = p.up || (p.cd ? 1 : 0); G.strokeStyle = p.sk; G.lineWidth = .11; G.beginPath(); G.moveTo(-.24, -1.36); G.lineTo(-.34 - (arm ? .05 : sw * .5), arm && !p.cd ? -1.85 : -.98); G.moveTo(.24, -1.36); const hx = p.rk || p.bat ? f * (.3 + kick * .5) : .34 + (arm ? .05 : sw * .5), hy = arm ? -1.95 : p.rk || p.bat ? -1.05 - kick * .7 : -.98; G.lineTo(hx, hy); G.stroke();
  G.fillStyle = K[0]; G.beginPath(); G.roundRect ? G.roundRect(-.27, -1.47, .54, .62, .11) : G.rect(-.27, -1.47, .54, .62); G.fill(); G.strokeStyle = 'rgba(0,0,0,.35)'; G.lineWidth = .025; G.stroke();
  G.fillStyle = p.sk; G.beginPath(); G.arc(0, -1.64, .16, 0, 7); G.fill(); G.fillStyle = p.hel || p.cap ? K[1] : p.hr; G.beginPath(); G.arc(0, -1.67, p.hel ? .2 : .17, Math.PI * .98, p.hel ? 6.9 : Math.PI * 2.02); G.fill();
  if (p.cd) { G.fillStyle = p.cd; G.fillRect(.26, -2.28, .22, .32) } if (p.stick) { G.strokeStyle = '#3a2a1a'; G.lineWidth = .06; G.beginPath(); G.moveTo(.3 * f, -1); G.lineTo(.62 * f, -.05); G.lineTo(.86 * f, -.03); G.stroke() } if (p.rk) { G.strokeStyle = '#eee'; G.lineWidth = .05; const s1 = V.sp === 'tabletennis' ? .5 : 1; G.beginPath(); G.moveTo(hx, hy); G.lineTo(hx + .3 * s1 * f, hy - .3 * s1); G.stroke(); G.beginPath(); G.ellipse(hx + .42 * s1 * f, hy - .44 * s1, .15, .2, .7 * f, 0, 7); if (s1 < 1) { G.fillStyle = '#b3241d'; G.fill() } else G.stroke() } if (p.bat && !p.run) { G.strokeStyle = '#d9b382'; G.lineWidth = .08; G.beginPath(); G.moveTo(hx, hy); G.lineTo(hx + (.2 + kick * .7), hy - .8 + kick * .7); G.stroke() }
  if (p.no !== '' && k > 15) { G.fillStyle = K[1]; G.font = '700 .34px Archivo,Arial'; G.textAlign = 'center'; if (p.s !== 2 && far(K[0], K[1] === '#111' ? '#111111' : K[1])) G.fillText(p.no, 0, -1.05) } G.restore();
  if (p.hero) { const w = 26 * cw / 700; G.fillStyle = '#000a'; G.fillRect(x - w / 2, y - 2.1 * k, w, 4); G.fillStyle = p.s ? '#ff7565' : '#5fd08c'; G.fillRect(x - w / 2, y - 2.1 * k, w * p.hp, 4) }
  if (V.o === p && k0 * C.sc > 6) { const yy = y - 2.25 * k - jump * k; G.fillStyle = '#ffd21f'; G.beginPath(); G.moveTo(x - 5, yy - 6); G.lineTo(x + 5, yy - 6); G.lineTo(x, yy); G.fill() }
}
function ballV() { const sp = V.sp, b = V.b; if (sp === 'snooker' || sp === 'esports') return; const [x, y, k] = pj(b.x, b.y, b.z), [gx, gy] = pj(b.x, b.y, sp === 'tabletennis' && b.x > 0 && b.x < 2.74 ? .77 : 0), r = Math.max(2.200, k * { football: .27, hockey: .16, basketball: .2, amfootball: .32, tennis: .1, badminton: .07, volleyball: .17, tabletennis: .03, baseball: .3 }[sp]) * Math.min(1.300, Math.max(1, cw / 700)); G.fillStyle = 'rgba(0,0,0,.3)'; G.beginPath(); G.ellipse(gx, gy, r * 1.100, r * .45, 0, 0, 7); G.fill(); if (V.fl && V.tr) { G.strokeStyle = 'rgba(255,255,255,.35)'; G.lineWidth = r * .9; G.beginPath(); V.tr.forEach((p, i) => { const q = pj(...p); i ? G.lineTo(q[0], q[1]) : G.moveTo(q[0], q[1]) }); G.stroke() } G.fillStyle = { hockey: '#111', basketball: '#e0762a', amfootball: '#7b4424', tennis: '#d9f23a' }[sp] || '#fff'; G.beginPath(); if (sp === 'amfootball') G.ellipse(x, y, r * 1.300, r * .8, .3, 0, 7); else G.arc(x, y, r, 0, 7); G.fill(); G.strokeStyle = 'rgba(0,0,0,.55)'; G.lineWidth = Math.max(.7, r * .14); G.stroke() }
function goalV(x, d, back) { const hk = V.sp === 'hockey', w = hk ? .95 : 3.66, H2 = V.F.H / 2, h = hk ? 1.3 : 2.6, dp = hk ? 1 : 2.2, X = x + d * dp, a = H2 - w, b = H2 + w, lw = Math.max(1.500, pc.F * .0022); G.globalAlpha = .4; for (let i = 0; i <= 10; i++) { const y = a + (b - a) * i / 10; poly([[x, y, h], [X, y, h * .75], [X, y, 0]], 0, hk ? '#555' : '#fff', .7) } for (let i = 0; i < 4; i++) { const z = h * .75 * i / 4; poly([[x, a, z], [X, a, z], [X, b, z], [x, b, z]], 0, hk ? '#555' : '#fff', .7) } G.globalAlpha = 1; poly([[x, a, 0], [x, a, h], [x, b, h], [x, b, 0]], 0, hk ? '#cc2230' : '#fff', lw) }
function hoopV(s) { const x = fx(s, 26.4), e = fx(s, 28.6), b = fx(s, 26.9), lw = pc.F * .006; poly([[e, 7.5, 0], [e, 7.5, 2.9], [b, 7.5, 3.2]], 0, '#2a2d33', lw); poly([[b, 6.6, 2.9], [b, 8.4, 2.9], [b, 8.4, 3.95], [b, 6.6, 3.95], [b, 6.6, 2.9]], 'rgba(255,255,255,.35)', '#fff', lw * .35); circ(x, 7.5, .3, 0, '#e2511c', lw * .4, 3.05); G.globalAlpha = .7; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; poly([[x + .3 * Math.cos(a), 7.5 + .3 * Math.sin(a), 3.05], [x + .16 * Math.cos(a), 7.5 + .16 * Math.sin(a), 2.55]], 0, '#fff', 1) } G.globalAlpha = 1 }
function netV() { const { W, H } = V.F, sp = V.sp, N = W / 2, h = { tennis: 1, badminton: 1.55, volleyball: 2.43, tabletennis: .93 }[sp], lo = { tennis: 0, badminton: .8, volleyball: 1.45, tabletennis: .78 }[sp], e = sp === 'tabletennis' ? .12 : .4; poly([[N, -e, lo], [N, -e, h], [N, H + e, h], [N, H + e, lo]], 'rgba(20,20,20,.28)'); G.globalAlpha = .4; for (let i = 1; i < 5; i++) poly([[N, -e, lo + (h - lo) * i / 5], [N, H + e, lo + (h - lo) * i / 5]], 0, '#fff', .7); for (let i = 0; i <= 14; i++) poly([[N, -e + (H + 2 * e) * i / 14, lo], [N, -e + (H + 2 * e) * i / 14, h]], 0, '#fff', .6); G.globalAlpha = 1; poly([[N, -e, h], [N, H + e, h]], 0, '#fff', Math.max(1.500, pc.F * .003)); for (const y of [-e, H + e]) poly([[N, y, sp === 'tabletennis' ? .76 : 0], [N, y, h]], 0, '#ddd', Math.max(1.500, pc.F * .003)) }
function drawV() {
  const { W, H, l, c, x } = V.F, C = V.C, sp = V.sp, lw = Math.max(1, pc.F * .0012), ln = 'rgba(255,255,255,.86)'; camV(); G.fillStyle = C.out || C.fl; G.fillRect(0, 0, cw, chh);
  const u = W / 105, back = { football: -5, amfootball: -5, hockey: -.3, basketball: -2.4, tennis: -4, badminton: -3, volleyball: -4, tabletennis: -2.5, baseball: -6 }[sp];
  if (back !== undefined) { // khán đài
    const st = C.v / 62, z1 = { football: 1.1, amfootball: 1.1, baseball: 4, tabletennis: .5 }[sp] || 1, x0 = V.cx - C.v * 1.6, x1 = V.cx + C.v * 1.6; poly([[x0, back, 0], [x1, back, 0], [x1, back - 30 * st, 24 * st], [x0, back - 30 * st, 24 * st]], '#343a44'); const top = pj(V.cx, back - 30 * st, 24 * st)[1]; if (top > 0) { G.fillStyle = '#23272e'; G.fillRect(0, 0, cw, top + 1) } const ex = V.tm < V.ex; for (const [a, r, col, f] of V.crowd) { const X = x0 + a * (x1 - x0), jp = ex ? Math.abs(Math.sin(V.tm * 9 + f * 9)) * .5 * st : 0, q = pj(X, back - (r + 1) * 1.700 * st, z1 + (r + .5) * 1.500 * st + jp); if (q[1] < -4) continue; const z = q[2] * .82 * st; G.fillStyle = col; G.globalAlpha = .95 - r * .03; G.fillRect(q[0] - z / 2, q[1] - z, z, z * 1.200) } G.globalAlpha = 1;
    poly([[x0, back, 0], [x1, back, 0], [x1, back, z1], [x0, back, z1]], sp === 'hockey' ? '#e9eef1' : '#0f2f1d'); const aw = 14 * st; for (let i = Math.floor(x0 / aw); i * aw < x1; i++) { const q = pj(i * aw, back, z1 * .28); G.fillStyle = sp === 'hockey' ? '#1a6f8f' : i % 2 ? '#ffd21f' : '#fff'; G.font = `800 ${Math.max(7, q[2] * z1 * .62)}px Archivo,Arial`; G.textAlign = 'left'; G.fillText(i % 2 ? 'VẠCH' : esc(tcode(i % 4 ? V.m.a : V.m.h)), q[0], q[1]) }
  }
  if (sp === 'baseball') { circ(50, 74, 27, '#b07a48'); poly([[50, 88], [64, 74], [50, 60], [36, 74]], '#3f8a4a'); circ(50, 92, 4.5, '#b07a48'); circ(50, 74.500, 2.600, '#b07a48');[[50, 92], [67.500, 74.500], [50, 57], [32.500, 74.500]].forEach(([a, b]) => box(a - .8, b - .8, a + .8, b + .8, .05, '#fff')); }
  else if (sp === 'snooker') { box(-1.500, -1.500, W + 1.500, H + 1.500, -.6, '#4a2413'); poly([[-1.500, H + 1.500, -.6], [W + 1.500, H + 1.500, -.6], [W + 1.500, H + 1.500, -3], [-1.500, H + 1.500, -3]], '#35180c'); box(-.4, -.4, W + .4, H + .4, 0, '#14633f'); box(.3, .3, W - .3, H - .3, 0, C.fl); poly([[7.500, .3], [7.500, 17.700]], 0, ln, lw); poly(Array.from({ length: 17 }, (_, i) => [7.500 - 3 * Math.sin(i * Math.PI / 16), 9 - 3 * Math.cos(i * Math.PI / 16)]), 0, ln, lw); PK.forEach(([a, b]) => circ(a, b, .85, '#0a0a0a')) }
  else if (sp === 'esports') { box(0, 0, W, H, 0, C.fl, '#7d6a9a', 3); for (const y of [6, 20, 34]) box(4, y - 2, W - 4, y + 2, 0, '#6d6248'); poly([[27, 0], [33, 0], [33, 40], [27, 40]], 'rgba(63,132,168,.75)'); for (let i = 0; i < 26; i++) { const a = (i * 7.3) % 52 + 4, b = [11, 14, 26, 29.500][i % 4], q = pj(a, b); if (a > 25 && a < 35) continue; G.fillStyle = '#1f3a2b'; G.beginPath(); G.arc(q[0], q[1] - q[2] * .8, q[2] * 1.200, 0, 7); G.fill() } for (const s of [0, 1]) for (const [a, b] of [[14, 6], [14, 20], [14, 34], [4, 20]]) { const X = fx(s, a), r = a === 4 ? 2.200 : 1; circ(X, b, r * 1.300, 'rgba(0,0,0,.3)'); poly([[X - r, b, 0], [X + r, b, 0], [X + r * .6, b, r * 4], [X - r * .6, b, r * 4]], V.K[s][0], '#fff8', 1.500) } }
  else if (sp === 'tabletennis') { box(-4, -2.400, W + 4, H + 3, 0, '#8d2f32'); for (const [a, b] of [[.3, .15], [2.440, .15], [.3, 1.370], [2.440, 1.370]]) poly([[a, b, 0], [a, b, .74]], 0, '#222', pc.F * .008) }
  else { const n = 18; if (sp === 'hockey') poly(l[0], C.fl); else if (C.fl === C.f2) box(0, 0, W, H, 0, C.fl); else for (let i = -6; i < n + 6; i++) box(W * i / n, -4 * u, W * (i + 1) / n, H + 30 * u, 0, i % 2 ? C.fl : C.f2); if (sp === 'basketball') for (const s of [0, 1]) box(fx(s, 0), 5, fx(s, 5.800), 10, 0, V.K[s][0]); if (sp === 'amfootball') for (const s of [0, 1]) box(fx(s, 0), 0, fx(s, 9), H, 0, V.K[s][0]); (x || []).forEach(([a, k]) => poly([[a, .3], [a, H - .3]], 0, k, lw * 2.500)); l.forEach(p => poly(p, 0, C.ln || ln, lw * (C.ln ? 2 : 1.300))); c.forEach(([a, b, r, k]) => circ(a, b, r, r < 1 ? ln : 0, k || ln, lw * 1.300)) }
  if (sp === 'football' || sp === 'hockey') { const e = sp === 'hockey' ? 4 : 0; goalV(e, -1); goalV(W - e, 1) } if (sp === 'amfootball') for (const s of [0, 1]) { const X = fx(s, 110); poly([[X, 24.500, 0], [X, 24.500, 3], [X, 21.500, 3], [X, 21.500, 10]], 0, '#ffd21f', lw * 3); poly([[X, 24.500, 3], [X, 27.500, 3], [X, 27.500, 10]], 0, '#ffd21f', lw * 3) }
  const D = V.P.filter(p => !p.off).map(p => [p.y, () => man(p)]); if (V.ref) D.push([V.ref.y, () => man(V.ref)]); if (sp !== 'snooker') D.push([V.b.y + .01, ballV]); if (sp === 'basketball') D.push([7.5, () => { hoopV(0); hoopV(1) }]);
  if (sp === 'tabletennis') D.push([H * .5, () => { box(0, 0, W, H, .76, '#1e5aa8', '#fff', lw * 1.500); poly([[0, H, .76], [W, H, .76], [W, H, .7], [0, H, .7]], '#123a70'); poly([[0, H / 2, .765], [W, H / 2, .765]], 0, '#fff9', lw); netV() }]); else if (['tennis', 'badminton', 'volleyball'].includes(sp)) D.push([H * .5, netV]);
  if (sp === 'tabletennis') D.forEach(d => { if (d[1] === ballV) d[0] = 99 }); if (sp === 'snooker') D.push([9, () => { [...V.X, { ...V.wb, c: '#fbfbf4' }].sort((a, b) => a.y - b.y).forEach(b => { const q = pj(b.x, b.y, .4), r = q[2] * .5; G.fillStyle = 'rgba(0,0,0,.35)'; G.beginPath(); G.ellipse(q[0] + r * .3, q[1] + r * .7, r, r * .6, 0, 0, 7); G.fill(); G.fillStyle = b.c; G.beginPath(); G.arc(q[0], q[1], r, 0, 7); G.fill(); G.fillStyle = 'rgba(255,255,255,.6)'; G.beginPath(); G.arc(q[0] - r * .3, q[1] - r * .35, r * .25, 0, 7); G.fill() }); if (V.cue) { const [a, b, c1, d] = V.cue, w = Math.sin(V.tm * 7) * .6; poly([[a + (a - c1) * -.05 * w, b + (b - d) * -.05 * w, .6], [c1, d, 2]], 0, '#e0b878', pc.F * .006) } }]);
  D.sort((a, b) => a[0] - b[0]).forEach(d => d[1]());
  if (sp === 'esports') V.sh = V.sh.filter(s => { const t = s.t; const X = s.x0 + (s.b.x - s.x0) * t, Y = s.y0 + (s.b.y - s.y0) * t, q = pj(X, Y, 1.500); G.fillStyle = '#fff'; G.beginPath(); G.arc(q[0], q[1], q[2] * .5, 0, 7); G.fill(); G.strokeStyle = s.c; G.lineWidth = 2.500; G.stroke(); return t < 1 });
}
let LT = 0;
function stepV(dt) {
  V.tm += dt; V.w -= dt; let g = 0; while (V.w <= 0 && g++ < 20) { const r = V.g.next(); if (r.done) { V.g = over(); break } V.w += Math.max(.001, r.value || .001) }
  if ((V.sp === 'football' || V.sp === 'hockey') && !V.stop) shape(dt); if (V.setf && !V.stop && (V.sp === 'basketball' || V.sp === 'esports')) V.setf();
  for (const p of V.ref ? [...V.P, V.ref] : V.P) { if (p.st) continue; const dx = p.tx - p.x, dy = p.ty - p.y, d = hyp(dx, dy), m = p.ls || p.sp * (V.sp === 'hockey' ? 1.2 : p.gk ? .7 : .85), v = Math.min(m, d * 3.2); p.v = (p.v || 0) + (v - (p.v || 0)) * Math.min(1, dt * 7); const mv = Math.min(d, p.v * dt); if (d > .02) { p.x += dx / d * mv; p.y += dy / d * mv; if (Math.abs(dx) > .3) p.fc = dx > 0 ? 1 : -1 } if (p.rk || p.v < .4) p.fc = p.rk ? (p.s ? -1 : 1) : V.b.x > p.x ? 1 : -1; p.ph += p.v * dt * 2.1 / Math.max(.5, V.C.sc * .8) }
  const b = V.b, f = V.fl; if (f) { f.t = Math.min(1, f.t + dt / f.d); b.x = f.x0 + (f.x1 - f.x0) * f.t; b.y = f.y0 + (f.y1 - f.y0) * f.t; b.z = f.z0 + (f.z1 - f.z0) * f.t + 4 * f.h * f.t * (1 - f.t); (V.tr ||= []).push([b.x, b.y, b.z]); if (V.tr.length > 7) V.tr.shift() } else { V.tr = []; if (V.o) { const o = V.o, bk = V.sp === 'basketball', k = Math.min(1, dt * 14); b.x += (o.x + (o.fc || 1) * (bk ? .45 : V.sp === 'amfootball' ? .3 : V.sp === 'hockey' ? 1.1 : .75) - b.x) * k; b.y += (o.y + .15 - b.y) * k; b.z = bk ? Math.abs(Math.sin(V.tm * 7)) * .9 + .15 : V.sp === 'amfootball' ? 1.6 : 0 } }
  for (const q of V.sp === 'snooker' ? [...V.X, V.wb] : []) if (q.mv) { const m = q.mv; m.t = Math.min(1, m.t + dt / m.d); const e = 1 - (1 - m.t) * (1 - m.t); q.x = m.x0 + (m.x1 - m.x0) * e; q.y = m.y0 + (m.y1 - m.y0) * e } if (V.sh) V.sh.forEach(s => s.t += dt * 3.5);
  const { W } = V.F, half = V.C.v * V.zm / 2, stat = !['football', 'hockey', 'basketball', 'amfootball'].includes(V.sp), over1 = W * .07, lo = half - over1, hi = W - half + over1, tx = lo > hi ? W / 2 : stat && V.zm === 1 ? W / 2 : clamp(V.cxl ?? b.x, lo, hi); V.cx += (tx - V.cx) * Math.min(1, dt * 2.6);
}
function hudV() {
  const b = $('#vid'), s = V.sb, m = V.m, rep = V.hl || V.hq; setH($('.vsb', b), `<span>${crest(m.h, 16)}${esc(tcode(m.h))}</span><b>${s.h}-${s.a}</b><span>${esc(tcode(m.a))}${crest(m.a, 16)}</span>${s.x ? `<em>${s.x}</em>` : ''}<i>${s.c || ''}</i>`); setH($('.vlv', b), rep ? `${ic('play')}${L('Xem lại', 'Replay')} ${V.hi || 1}/${V.hn}` : m.st === 'live' ? `<i class="dot"></i>${L('Mô phỏng trực tiếp', 'Live simulation')}` : L('Đã kết thúc', 'Full time')); const bn = $('.vbn', b), on = V.ban && V.tm < V.bt; bn.classList.toggle('on', !!on); bn.classList.toggle('goal', V.bc === 'goal'); if (on) setH(bn, V.ban); setH($('.vcp', b), V.cap || ''); setH($('.vst', b), V.pau ? `<button data-act="vplay" aria-label="${L('Phát', 'Play')}">${ic('play')}</button>` : V.stop ? `<b>${V.stop}</b>${hlOf(m).length ? `<button class="pri" data-act="vhl">${L('Xem các pha chính', 'Watch highlights')}</button>` : ''}` : ''); $('.vst', b).hidden = !V.pau && !V.stop;
  setH($('[data-act=vplay].ib', b), V.pau ? ic('play') : '<svg class="ic" viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg>'); const h = $('[data-act=vhl]:not(.pri)', b); if (h) setH(h, rep && m.st === 'live' ? `<i class="dot"></i>${L('Về trực tiếp', 'Back to live')}` : `${ic('play')}${L('Các pha chính', 'Highlights')}`);
}
function loopV(t) {
  requestAnimationFrame(loopV); const box = $('#vid'); if (!box) { if (V?.snd) sndV(0); if (document.body.classList.contains('vx')) { document.body.classList.remove('vx'); window.VachApp?.wide(false) } return } const id = box.dataset.m; if (!V || V.id !== id) { if (V?.snd) sndV(0); vidInit(M[id]) }
  const cv = $('canvas', box), r = cv.clientWidth, d = Math.min(2, devicePixelRatio || 1), w = Math.min(1600, Math.round(r * d)); if (!w) return; if (cv.width !== w) { cv.width = w; cv.height = Math.round(w * cv.clientHeight / r) } G = cv.getContext('2d'); cw = cv.width; chh = cv.height; const dt = Math.min(.05, (t - LT) / 1000 || .016); LT = t; if (!V.pau) stepV(dt); camV(); drawV(); if (!(V.fr = ((V.fr || 0) + 1) % 5)) hudV();
}
// ---- Âm thanh ----
let actx, crowdG; const sndV = on => { if (!V) return; V.snd = on; try { if (on && !actx) { actx = new (window.AudioContext || webkitAudioContext)(); const n = actx.createBuffer(1, actx.sampleRate * 3, actx.sampleRate), d = n.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) d[i] = l = l * .96 + (Math.random() * 2 - 1) * .12; const s = actx.createBufferSource(), f = actx.createBiquadFilter(); s.buffer = n; s.loop = true; f.type = 'bandpass'; f.frequency.value = 620; f.Q.value = .5; crowdG = actx.createGain(); crowdG.gain.value = 0; s.connect(f).connect(crowdG).connect(actx.destination); s.start() } if (actx) { actx.resume(); crowdG.gain.setTargetAtTime(on ? .22 : 0, actx.currentTime, .2) } } catch { } };
const roar = (k = 1) => { if (V.snd && actx) { const g = crowdG.gain, t = actx.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(.22 + k * .9, t, .12); g.setTargetAtTime(.22, t + 1 + k * 1.6, .8) } }, tone = (f, d, v, ty = 'sine') => { if (!V.snd || !actx) return; const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime; o.type = ty; o.frequency.setValueAtTime(f, t); if (ty === 'sine') o.frequency.exponentialRampToValueAtTime(f * .5, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(actx.destination); o.start(); o.stop(t + d) }, thump = () => tone(170, .09, .25), whis = () => tone(2300, .4, .06, 'triangle');

// ---- Khung ----
const vidH = m => `<div class="vbox">${seg('vid', [['v', `${ic('play')} ${L('Video mô phỏng', 'Video simulation')}`], ['2', L('Theo dõi bóng', 'Ball tracker')]], S.vid || 'v')}${S.vid === '2' ? trk3(m) : `<section class="vid" id="vid" data-m="${m.id}" aria-label="${L('Video mô phỏng trận đấu', 'Match video simulation')}"><div class="vs1"><canvas role="img" aria-label="${esc(tn(m.h))} – ${esc(tn(m.a))}"></canvas><div class="vsb"></div><span class="vlv"></span><span class="vcp"></span><div class="vbn"></div><div class="vst" hidden></div></div><div class="vct"><button class="ib" data-act="vplay" aria-label="${L('Phát hoặc dừng', 'Play or pause')}"></button><button class="vh" data-act="vhl"></button><button class="ib" data-act="vsnd" aria-pressed="false" aria-label="${L('Âm thanh khán đài', 'Crowd sound')}"><svg class="ic" viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path class="on" d="M16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11"/></svg></button><button class="ib" data-act="vcam" aria-pressed="false" aria-label="${L('Quay cận cảnh', 'Close-up camera')}">${ic('search')}</button><button class="ib" data-act="vfull" aria-label="${L('Phóng to', 'Expand')}"><svg class="ic" viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button></div></section>`}</div>`;
Object.assign(ACT, {
  vplay() { V.pau = !V.pau; hudV() }, vhl() { if ((V.hl || V.hq) && V.m.st === 'live') vidLive(); else { const h = hlOf(V.m); if (!h.length) return toast(L('Trận này chưa có pha nào đáng xem lại', 'No highlights in this match yet')); playHl(h) } hudV() }, vsnd(b) { sndV(V.snd ? 0 : 1); b.setAttribute('aria-pressed', !!V.snd) }, vcam(b) { V.zm = V.zm === 1 ? .6 : 1; b.setAttribute('aria-pressed', V.zm < 1) }, vfull() { const on = document.body.classList.toggle('vx'); window.VachApp?.wide(on) },
});
addEventListener('keydown', e => { if (e.key === 'Escape') document.body.classList.remove('vx') });
requestAnimationFrame(loopV);
