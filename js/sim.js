// Bộ mô phỏng: mỗi trận có một "kịch bản" cố định theo id; con trỏ m.c chạy tới đâu thì tỉ số/thống kê tính tới đó.
const NOW0 = new Date(), DAY0 = new Date(NOW0.getFullYear(), NOW0.getMonth(), NOW0.getDate());
const dayDate = d => new Date(DAY0.getFullYear(), DAY0.getMonth(), DAY0.getDate() + d);
const M = {}, ALL = [];

function mk(l, h, a, d, x) {
  const id = [l.id, x.rd, x.i].join('-').toLowerCase(), S = SP[l.sp], r = rng(id + 'k'), u = r(), u2 = r();
  const m = { id, lg: l.id, sp: l.sp, h, a, d, ...x };
  if (d === 0) {
    m.st = (l.top && x.i === 0) || u < .4 ? 'live' : u < .58 ? 'ft' : 'ns';
    let k;
    if (m.st === 'live') { m.f0 = .12 + .74 * u2; k = +NOW0 - (S.id === 'football' ? m.f0 * 105 : m.f0 * 125) * 6e4 }
    else if (m.st === 'ft') k = Math.max(+DAY0, +NOW0 - (150 + u2 * 420) * 6e4);
    else k = Math.min(Math.max(+DAY0 + 1425 * 6e4, +NOW0 + 3e5), +NOW0 + (10 + u2 * 500) * 6e4);
    m.t = new Date(Math.round(k / 3e5) * 3e5); if (m.st === 'ns' && m.t <= NOW0) m.t = new Date(+NOW0 + 3e5);
  } else {
    m.st = d < 0 ? 'ft' : 'ns';
    const b = dayDate(d); b.setMinutes([13, 15, 17, 18, 19, 20, 21, 22][Math.floor(u * 8)] * 60 + [0, 0, 15, 30, 45][Math.floor(u2 * 5)]); m.t = b;
  }
  M[id] = m; ALL.push(m); return m;
}
function roundRobin(ids) {
  const n = ids.length, a = ids.slice(), R = [];
  // xáo theo hạt giống để đội mạnh không gặp nhau đều đặn
  const r = rng(ids.join()); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1));[a[i], a[j]] = [a[j], a[i]] }
  for (let k = 0; k < n - 1; k++) { const p = []; for (let i = 0; i < n / 2; i++) { const x = a[i], y = a[n - 1 - i]; p.push((k + i) % 2 ? [x, y] : [y, x]) } R.push(p); a.splice(1, 0, a.pop()) }
  return R.concat(R.map(p => p.map(([x, y]) => [y, x])));
}
const winner = m => { if (m?.st !== 'ft') return null; const s = score(m); return s.h > s.a ? m.h : m.a };
function buildKo(l, ids, cur) {
  l.ko = []; let ent = ids;
  for (let r = 0; ent.length > 1; r++) {
    const row = [];
    for (let i = 0; i < ent.length / 2; i++) {
      const h = ent[i * 2], a = ent[i * 2 + 1], half = ent.length / 4;
      row.push(h && a && r <= cur ? mk(l, h, a, r < cur ? (r - cur) * 2 + i % 2 : (i < half || half < 1 ? 0 : 1), { rd: 'k' + r, i, ko: 1 }) : { h, a, tbd: 1 });
    }
    l.ko.push(row); ent = row.map(m => m.tbd ? null : winner(m));
  }
}
function initLive(m) { const s = script(m); m.c = SP[m.sp].kind === 'timed' ? s.len * m.f0 : Math.floor((s.length - 1) * m.f0); if (m.sp === 'football' && m.c > 45 && m.c < 47) m.c = 50 }

// ---- cầu thủ ----
const POS = { basketball: ['PG', 'SG', 'SF', 'PF', 'C'], volleyball: ['S', 'OH', 'MB', 'OP', 'L'], esports: ['TOP', 'JGL', 'MID', 'ADC', 'SUP'], hockey: ['C', 'LW', 'RW', 'D', 'G'], baseball: ['P', 'C', '1B', '2B', '3B', 'SS', 'LF', 'CF', 'RF'], amfootball: ['QB', 'RB', 'WR', 'TE', 'LB', 'CB', 'S', 'K'] };
const SQ = {};
function squad(tid) {
  if (SQ[tid]) return SQ[tid]; const t = T[tid]; if (t.ind) return SQ[tid] = [];
  const n = { football: 23, basketball: 12, volleyball: 12, esports: 6, hockey: 18, baseball: 18, amfootball: 16 }[t.sp], used = new Set(), nums = new Set();
  return SQ[tid] = Array.from({ length: n }, (_, i) => {
    const r = rng(tid + 'sq' + i); let nat = r() < (t.nat ? 1 : t.co === 'vn' ? .85 : .5) && t.co !== 'eu' ? t.co : pick(r, ['fr', 'br', 'ar', 'es', 'de', 'nl', 'pt', 'en', 'dk', 'jp', 'us']), nm; do nm = nameOf(r, nat); while (used.has(nm)); used.add(nm);
    let num = i ? 0 : 1; while (!num || nums.has(num)) num = 2 + Math.floor(r() * (i < 12 ? 20 : 60)); nums.add(num);
    const pos = t.sp === 'football' ? (i < 3 ? 'GK' : i < 11 ? 'DF' : i < 18 ? 'MF' : 'FW') : POS[t.sp][i % POS[t.sp].length];
    return { id: tid + '-' + i, i, tid, n: nm, num, pos, nat, age: 18 + Math.floor(r() * 17), ht: (t.sp === 'basketball' || t.sp === 'volleyball' ? 188 : 172) + Math.floor(r() * 24), val: Math.max(.2, +((t.lg === 'vl1' ? 1 : 70) * Math.pow(t.s * .7 + .3, 2) * (.15 + r() * r())).toFixed(1)), foot: r() < .27 ? 'L' : 'R', inj: r() < .07, sk: Array.from({ length: 6 }, () => 55 + Math.floor(r() * 30 + t.s * 12)) };
  });
}
const pl = id => { const k = id.lastIndexOf('-'); return T[id.slice(0, k)] && squad(id.slice(0, k))[+id.slice(k + 1)] };
const FORMS = { '4-3-3': [4, 3, 3], '4-2-3-1': [4, 5, 1, [2, 3]], '4-4-2': [4, 4, 2], '3-5-2': [3, 5, 2] };
function lineup(m, s) {
  const tid = s ? m.a : m.h, r = rng(m.id + 'xi' + s), f = pick(r, Object.keys(FORMS)), F = FORMS[f], q = squad(tid), xi = [0];
  const take = (from, to, n) => { const a = []; for (let i = from; i < to && a.length < n; i++) if (!q[i].inj) a.push(i); for (let i = from; a.length < n; i++) if (!a.includes(i)) a.push(i); xi.push(...a) };
  take(3, 11, F[0]); take(11, 18, F[1]); take(18, 23, F[2]);
  return { f, rows: [1, F[0], ...(F[3] || [F[1]]), F[2]], xi, bench: q.map((_, i) => i).filter(i => !xi.includes(i) && !q[i].inj), out: q.filter(p => p.inj).map(p => p.i) };
}

// ---- kịch bản ----
const diff = m => { const h = T[m.h], a = T[m.a]; return h.s - a.s + (h.ind || h.nat ? 0 : .12) };
const pois = (r, l) => { let k = 0, p = Math.exp(-l), s = p, u = r(); while (u > s && k < 40) { k++; p *= l / k; s += p } return k };
const lam = m => { const d = diff(m); return [1.4 * Math.exp(.75 * d), 1.25 * Math.exp(-.75 * d)] };
function script(m) {
  if (m._s) return m._s; const S = SP[m.sp], r = rng(m.id + 's'), D = diff(m);
  if (S.kind === 'sets') return m._s = setScript(m, S, r, D);
  const ev = [], len = m.sp === 'football' ? 93 + Math.floor(r() * 4) : S.P * S.U;
  if (m.sp === 'football') {
    const [lh, la] = lam(m), T0 = []; let hg = pois(r, lh), ag = pois(r, la);
    const tm = () => 2 + r() * (len - 3);
    for (let i = 0; i < hg; i++) T0.push([tm(), 0, 'goal']); for (let i = 0; i < ag; i++) T0.push([tm(), 1, 'goal']);
    if (m.ko && hg === ag) T0.push([len - .8, r() < .5 + D * .3 ? 0 : 1, 'goal']);
    for (const s of [0, 1]) {
      for (let i = pois(r, 1.8); i--;) T0.push([10 + r() * 80, s, 'yc']); if (r() < .06) T0.push([35 + r() * 50, s, 'rc']);
      for (let i = 2 + pois(r, 3 + (s ? -D : D)); i--;) T0.push([tm(), s, 'cor']);
      for (let i = 3 + Math.floor(r() * 3); i--;) T0.push([54 + r() * 34, s, 'sub']); if (r() < .12) T0.push([tm(), s, 'var']); if (r() < .06) T0.push([tm(), s, 'miss']);
    }
    T0.sort((a, b) => a[0] - b[0]);
    const L = [lineup(m, 0), lineup(m, 1)], on = L.map(x => x.xi.slice()), be = L.map(x => x.bench.filter(i => i > 2)), booked = [new Set(), new Set()];
    const shooter = s => { const w = on[s].flatMap(i => Array(i > 17 ? 8 : i > 10 ? 4 : i > 2 ? 1 : 0).fill(i)); return w.length ? pick(r, w) : on[s][1] };
    for (const [t, s, k] of T0) {
      const e = { t, s, k };
      if (k === 'goal') { const u = r(); e.n = 1; e.pen = u < .1; e.og = u > .97; e.p = e.og ? pick(r, on[1 - s].slice(1)) : shooter(s); if (!e.pen && !e.og && r() < .75) { const o = on[s].filter(i => i !== e.p && i > 2); e.q = pick(r, o) } }
      else if (k === 'sub') { const o = on[s].slice(1); if (!be[s].length) continue; e.q = pick(r, o); const same = be[s].filter(i => (i > 17) === (e.q > 17)); e.p = pick(r, same.length ? same : be[s]); on[s][on[s].indexOf(e.q)] = e.p; be[s].splice(be[s].indexOf(e.p), 1) }
      else if (k === 'yc') { const o = on[s].filter(i => i > 2 && !booked[s].has(i)); e.p = pick(r, o); booked[s].add(e.p) }
      else if (k === 'rc') { e.p = pick(r, on[s].filter(i => i > 2)); on[s].splice(on[s].indexOf(e.p), 1) }
      else if (k !== 'cor') e.p = shooter(s);
      ev.push(e);
    }
  } else if (m.sp === 'basketball') {
    const q = [squad(m.h), squad(m.a)], w = i => i < 5 ? 5 - i * .4 : i < 9 ? 2 : .7, W = q[0].flatMap((_, i) => Array(Math.round(w(i) * 4)).fill(i));
    let s = 0;
    for (let t = .2; t < 47.9; t += .17 + r() * .13) {
      const u = r(), mk = .56 + (s ? -D : D) * .045, e = { t, s, p: pick(r, W) }, o = i => { let x; do x = pick(r, W); while (x === i); return x };
      if (u < mk) { e.k = 'pts'; e.n = r() < .33 ? 3 : r() < .82 ? 2 : 1; if (e.n > 1 && r() < .6) e.q = o(e.p) }
      else if (u < .9) { e.k = 'miss3'; e.rs = r() < .74 ? 1 - s : s; e.q = pick(r, W) } else if (u < .96) e.k = 'to'; else { e.k = 'foul' }
      ev.push(e); s = 1 - s;
    }
  } else {
    const f = m.sp === 'hockey' ? [1] : m.sp === 'baseball' ? [1, 1, 1, 2, 2, 3] : [7, 7, 7, 3, 3, 6], ex = f.reduce((a, b) => a + b) / f.length, n = squad(m.h).length;
    for (const s of [0, 1]) for (let i = pois(r, S.avg / 2 / ex * Math.exp((s ? -D : D) * .35)); i--;) {
      let t = r() * (len - .4) + .2; if (m.sp === 'baseball') t = Math.floor(t / 6) * 6 + (s ? 0 : 3) + (t % 3);
      const p = m.sp === 'amfootball' ? 1 + Math.floor(r() * 3) : 0; ev.push({ t, s, k: 'pts', n: pick(r, f), p: p || Math.floor(r() * n), q: r() < .7 ? Math.floor(r() * n) : undefined });
    }
    if (m.sp === 'hockey') for (const s of [0, 1]) for (let i = pois(r, 3); i--;) ev.push({ t: r() * 59, s, k: 'pim', p: Math.floor(r() * n) });
    for (const e of ev) if (m.sp === 'amfootball' && e.n === 3) e.p = 7;
    ev.sort((a, b) => a.t - b.t);
  }
  if (!S.draw) { const s = [0, 0]; ev.forEach(e => e.n && (s[e.s] += e.n)); if (s[0] === s[1]) ev.push({ t: len - .06, s: m.sp === 'baseball' ? 0 : r() < .5 + D * .3 ? 0 : 1, k: 'pts', n: m.sp === 'amfootball' ? 3 : m.sp === 'basketball' ? 2 : 1, p: m.sp === 'amfootball' ? 7 : 1 }) }
  ev.len = len; return m._s = ev;
}
function setScript(m, S, r, D) {
  const out = [], sets = [[0, 0]], won = [0, 0]; let srv = r() < .5 ? 0 : 1, pt = [0, 0];
  const p = clamp(.5 + D * .1, .36, .64), push = w => out.push({ sets: sets.map(x => x.slice()), won: won.slice(), pt: pt.slice(), srv, w });
  push();
  const endSet = w => { won[w]++; pt = [0, 0]; const done = won[w] === S.N; if (!done) sets.push([0, 0]); return done };
  for (let g = 0; g < 3000; g++) {
    const c = sets[sets.length - 1];
    if (S.id === 'tennis') {
      const tb = c[0] === 6 && c[1] === 6, w = r() < (tb ? p : srv ? p - .12 : p + .12) ? 0 : 1; pt[w]++;
      if (pt[w] >= (tb ? 7 : 4) && pt[w] - pt[1 - w] >= 2) { c[w]++; pt = [0, 0]; srv = 1 - srv; if (c[w] === 7 || (c[w] === 6 && c[1 - w] < 5)) { const d = endSet(w); push(w); if (d) break; continue } }
      push(w);
    } else {
      const w = r() < (S.id === 'snooker' ? .5 + D * .12 : p) ? 0 : 1; c[w] += S.id === 'snooker' ? 1 + Math.floor(r() * r() * 70) : 1; srv = w;
      const to = S.last && sets.length === S.N * 2 - 1 ? S.last : S.to;
      if (c[w] >= to && c[w] - c[1 - w] >= S.by) { const d = endSet(w); push(w); if (d) break } else push(w);
    }
  }
  return out;
}
const endOf = m => SP[m.sp].kind === 'timed' ? script(m).len : script(m).length - 1;
const cur = m => m.st === 'ft' ? endOf(m) : m.st === 'ns' ? 0 : m.c ?? (initLive(m), m.c);
const setAt = m => script(m)[Math.min(Math.floor(cur(m)), script(m).length - 1)];
const evs = m => m.st === 'ns' ? [] : script(m).filter(e => e.t <= cur(m));
const perOf = (m, t) => { const S = SP[m.sp]; return m.sp === 'football' ? (t > 45 ? 1 : 0) : Math.min(S.P - 1, Math.floor(t / S.U)) };
function score(m) {
  if (m.st === 'ns') return null; if (m._f) return m._f; const S = SP[m.sp]; let o;
  if (S.kind === 'sets') { const x = setAt(m); o = { h: x.won[0], a: x.won[1], per: x.sets, pt: x.pt, srv: x.srv } }
  else { const c = cur(m), k = perOf(m, c), per = Array.from({ length: k + 1 }, () => [0, 0]); let h = 0, a = 0; for (const e of script(m)) { if (e.t > c) break; if (e.n) { per[perOf(m, e.t)][e.s] += e.n; e.s ? a += e.n : h += e.n } } o = { h, a, per } }
  if (m.st === 'ft') m._f = o; return o;
}
function clock(m) {
  if (m.st === 'ns') return ''; if (m.st === 'ft') return L('KT', 'FT'); const c = cur(m), S = SP[m.sp], k = perOf(m, c);
  if (m.sp === 'football') return m.ht ? L('Nghỉ', 'HT') : c >= 90 ? `90+${Math.floor(c - 90) + 1}'` : `${Math.floor(c) + 1}'`;
  if (m.sp === 'baseball') return (c % 6 < 3 ? '▲' : '▼') + (k + 1);
  if (S.kind === 'timed') { const r = S.U - (c - k * S.U), mm = Math.floor(r), ss = Math.floor((r - mm) * 60); return `${m.sp === 'hockey' ? 'P' : 'Q'}${k + 1} ${String(mm).padStart(2, 0)}:${String(ss).padStart(2, 0)}` }
  return (m.sp === 'snooker' ? 'Frame ' : m.sp === 'esports' ? 'Map ' : 'Set ') + setAt(m).sets.length;
}
const TP = ['0', '15', '30', '40'];
const tpt = (m, s) => { const x = setAt(m), c = x.sets[x.sets.length - 1], a = x.pt[s], b = x.pt[1 - s]; return c && c[0] === 6 && c[1] === 6 ? String(a) : a > 3 || b > 3 ? (a > b ? 'A' : '40') : TP[a] };

// ---- thống kê ----
function fstats(m, t = cur(m)) {
  const r = rng(m.id + 'st'), D = diff(m), f = Math.pow(clamp(t / 93, 0, 1), .95), E = m.st === 'ns' ? [] : script(m).filter(e => e.t <= t), n = (s, k) => E.filter(e => e.s === s && e.k === k).length;
  const pos = clamp(Math.round(50 + D * 14 + (r() - .5) * 14 + Math.sin(t / 6) * (t < 90 ? 2 : 0)), 28, 72), v = (b, k) => [0, 1].map(s => Math.round(b * (1 + (s ? -D : D) * k) * (.75 + r() * .5) * f));
  const xs = v(3.4, .4), off = v(5, .4), bl = v(3, .4), g = [0, 1].map(s => E.filter(e => e.s === s && e.k === 'goal' && !e.og).length), sot = g.map((x, s) => x + xs[s]), sh = sot.map((x, s) => x + off[s] + bl[s]), pa = v(470, .35);
  const acc = [0, 1].map(s => Math.round(76 + (s ? -D : D) * 6 + r() * 8));
  return { pos: [pos, 100 - pos], xg: sot.map((x, s) => +(x * .19 + off[s] * .05).toFixed(2)), sh, sot, off, bl, att: v(105, .2), dan: v(48, .35), cor: [n(0, 'cor'), n(1, 'cor')], foul: v(11, -.1), offs: v(2, .2), pass: pa, acc, tk: v(16, -.1), sv: [Math.max(0, sot[1] - g[1]), Math.max(0, sot[0] - g[0])], thr: v(20, 0), yc: [n(0, 'yc'), n(1, 'yc')], rc: [n(0, 'rc'), n(1, 'rc')] };
}
const FST = [['pos', 'Kiểm soát bóng', 'Possession', '%'], ['xg', 'Bàn thắng kỳ vọng (xG)', 'Expected goals (xG)'], ['sh', 'Tổng cú sút', 'Total shots'], ['sot', 'Sút trúng đích', 'Shots on target'], ['off', 'Sút ra ngoài', 'Shots off target'], ['bl', 'Sút bị chặn', 'Blocked shots'], ['att', 'Tấn công', 'Attacks'], ['dan', 'Tấn công nguy hiểm', 'Dangerous attacks'], ['cor', 'Phạt góc', 'Corners'], ['pass', 'Đường chuyền', 'Passes'], ['acc', 'Chuyền chính xác', 'Pass accuracy', '%'], ['foul', 'Phạm lỗi', 'Fouls'], ['offs', 'Việt vị', 'Offsides'], ['tk', 'Tắc bóng', 'Tackles'], ['sv', 'Cứu thua', 'Saves'], ['thr', 'Ném biên', 'Throw-ins'], ['yc', 'Thẻ vàng', 'Yellow cards'], ['rc', 'Thẻ đỏ', 'Red cards']];
function statRows(m, half) { // [nhãn, h, a, đơn vị]
  if (m.sp === 'football') {
    const c = cur(m), a = fstats(m, half === 1 ? Math.min(c, 45) : c), b = half === 2 ? fstats(m, 45) : null;
    return FST.map(([k, vi, en, u]) => [L(vi, en), ...a[k].map((x, i) => b && !['pos', 'acc'].includes(k) ? +Math.max(0, x - b[k][i]).toFixed(2) : x), u || '']);
  }
  const E = SP[m.sp].kind === 'timed' ? evs(m) : [], n = f => [0, 1].map(s => E.filter(e => f(e, s)).length), sum = f => [0, 1].map(s => E.reduce((x, e) => x + (f(e, s) ? e.n : 0), 0));
  if (m.sp === 'basketball') {
    const fg = n((e, s) => e.s === s && e.n > 1), t3 = n((e, s) => e.s === s && e.n === 3), ms = n((e, s) => e.s === s && e.k === 'miss3');
    return [[L('Ném trúng', 'Field goals made'), ...fg, ''], [L('Tỉ lệ ném', 'Field goal %'), ...fg.map((x, s) => Math.round(100 * x / Math.max(1, x + ms[s]))), '%'], [L('Ném 3 điểm', '3-pointers'), ...t3, ''], [L('Ném phạt', 'Free throws'), ...n((e, s) => e.s === s && e.n === 1), ''], [L('Bắt bóng bật bảng', 'Rebounds'), ...n((e, s) => e.rs === s), ''], [L('Kiến tạo', 'Assists'), ...n((e, s) => e.s === s && e.n && e.q !== undefined), ''], [L('Mất bóng', 'Turnovers'), ...n((e, s) => e.s === s && e.k === 'to'), ''], [L('Phạm lỗi', 'Fouls'), ...n((e, s) => e.s !== s && e.k === 'foul'), '']];
  }
  const r = rng(m.id + 'gs'), f = cur(m) / endOf(m), g = (b, sp = .4) => [0, 1].map(() => Math.round(b * (1 - sp / 2 + r() * sp) * f)), sc = score(m) || { h: 0, a: 0, per: [] };
  if (SP[m.sp].kind === 'sets') {
    const ss = m.st === 'ns' ? [] : script(m).slice(1, Math.floor(cur(m)) + 1), pw = [0, 1].map(s => ss.filter(x => x.w === s).length), str = [0, 1].map(s => { let b = 0, k = 0; ss.forEach(x => { k = x.w === s ? k + 1 : 0; b = Math.max(b, k) }); return b });
    const rows = [[m.sp === 'snooker' ? L('Lượt ghi điểm', 'Scoring visits') : m.sp === 'esports' ? L('Mạng hạ gục', 'Kills') : L('Tổng điểm thắng', 'Points won'), ...pw, ''], [L('Chuỗi điểm dài nhất', 'Longest streak'), ...str, '']];
    const X = { tennis: [['Ace', 'Aces', 7], ['Lỗi giao bóng kép', 'Double faults', 3], ['Giao bóng 1 vào sân', '1st serve in', 0], ['Điểm winner', 'Winners', 28], ['Lỗi tự đánh hỏng', 'Unforced errors', 24]], volleyball: [['Đập bóng ăn điểm', 'Attack points', 48], ['Chắn bóng', 'Blocks', 9], ['Ace', 'Aces', 6], ['Lỗi', 'Errors', 18]], badminton: [['Smash ăn điểm', 'Smash winners', 16], ['Điểm bỏ nhỏ', 'Net points', 11], ['Lỗi tự đánh hỏng', 'Unforced errors', 12]], esports: [['Trụ phá', 'Towers', 15], ['Rồng / mục tiêu', 'Objectives', 6], ['Vàng (nghìn)', 'Gold (k)', 118]], snooker: [['Break 50+', '50+ breaks', 3], ['Tỉ lệ pot', 'Pot success', 0], ['Cú an toàn', 'Safeties', 22]], tabletennis: [['Điểm giao bóng', 'Serve points', 19], ['Điểm trả giao', 'Receive points', 15]] }[m.sp];
    return rows.concat(X.map(([a, b, v]) => { if (v) return [L(a, b), ...g(v), '']; const p = [0, 1].map(() => m.st === 'ns' ? 0 : 58 + Math.round(r() * 26)); return [L(a, b), ...p, '%'] }));
  }
  if (m.sp === 'hockey') { const sv = g(26), sh = [sc.h + sv[1], sc.a + sv[0]]; return [[L('Sút trúng đích', 'Shots on goal'), ...sh, ''], [L('Cứu thua', 'Saves'), ...sv, ''], [L('Truy cản', 'Hits'), ...g(22), ''], [L('Phút phạt', 'Penalty minutes'), ...n((e, s) => e.s === s && e.k === 'pim').map(x => x * 2), ''], [L('Thắng tranh bóng', 'Faceoffs won'), ...g(29), '']] }
  if (m.sp === 'baseball') return [[L('Điểm chạy', 'Runs'), sc.h, sc.a, ''], [L('Cú đánh', 'Hits'), sc.h + g(5)[0], sc.a + g(5)[1], ''], ['Home run', ...n((e, s) => e.s === s && e.n > 1), ''], ['Strikeout', ...g(9), ''], [L('Đi bộ', 'Walks'), ...g(4), ''], [L('Lỗi', 'Errors'), ...g(1.2), '']];
  return [[L('Tổng yard', 'Total yards'), ...g(340), ''], [L('Yard chuyền', 'Passing yards'), ...g(220), ''], [L('Yard chạy', 'Rushing yards'), ...g(115), ''], ['Touchdown', ...n((e, s) => e.s === s && e.n > 3), ''], ['Field goal', ...n((e, s) => e.s === s && e.n === 3), ''], ['First down', ...g(20), ''], [L('Mất bóng', 'Turnovers'), ...g(1.6, 1), '']];
}
function boxScore(m, s) {
  const q = squad(s ? m.a : m.h), E = evs(m), f = cur(m) / endOf(m);
  return q.map((p, i) => { const o = { p, pts: 0, reb: 0, ast: 0, t3: 0, fg: 0, fga: 0, to: 0, min: 0 }; E.forEach(e => { if (e.s === s && e.p === i) { if (e.n) { o.pts += e.n; if (e.n > 1) { o.fg++; o.fga++ } if (e.n === 3) o.t3++ } else if (e.k === 'miss3') o.fga++; else if (e.k === 'to') o.to++ } if (e.s === s && e.q === i && e.n) o.ast++; if (e.k === 'miss3' && e.rs === s && e.q === i) o.reb++ }); if (m.sp === 'basketball') o.min = Math.round((i < 5 ? 34 - i : i < 9 ? 17 : 1.7) * f); return o });
}
function ratings(m, s) { const o = {}, E = evs(m), r = rng(m.id + 'rt' + s), f = clamp(cur(m) / 60, .2, 1), sc = score(m) || { h: 0, a: 0 }, w = (s ? sc.a - sc.h : sc.h - sc.a) * .15; squad(s ? m.a : m.h).forEach((_, i) => { o[i] = 6.6 + w + (r() - .45) * 1.3 * f }); E.forEach(e => { if (e.k === 'goal' && e.og) { if (e.s !== s) o[e.p] -= .8; return } if (e.s !== s) return; if (e.k === 'goal') { o[e.p] += 1; if (e.q !== undefined) o[e.q] += .6 } if (e.k === 'yc') o[e.p] -= .3; if (e.k === 'rc') o[e.p] -= 1.6 }); for (const k in o) o[k] = clamp(o[k], 3, 10).toFixed(1); return o }
const momentum = m => { const c = cur(m), out = []; for (let i = 0; i < Math.min(c, 95); i++) { const x = hash(m.id) % 97; let v = Math.sin(i / 3.1 + x) * .45 + Math.sin(i / 7.3 + x * 2) * .4 + diff(m) * .35 + Math.sin(i * 2.7 + x) * .2; for (const e of script(m)) if (e.k === 'goal' && e.t <= c && i <= e.t && e.t - i < 3) v = e.s ? -1 : 1; out.push(clamp(v, -1, 1)) } return out };

// ---- bảng xếp hạng & thống kê mùa ----
const _st = {};
function standings(lid, side = 0, g) { // side 0 tất cả, 1 nhà, 2 khách
  const l = LG[lid], ids = g === undefined ? l.teams : l.groups[g], done = ALL.filter(m => m.lg === lid && !m.ko && m.st === 'ft'), key = [lid, side, g, done.length].join(); if (_st[key]) return _st[key];
  const R = Object.fromEntries(ids.map(id => [id, { id, p: 0, w: 0, d: 0, l: 0, f: 0, a: 0, pts: 0, form: [] }]));
  done.sort((x, y) => x.t - y.t).forEach(m => { const s = score(m); let gh = s.h, ga = s.a; for (const [id, x, y, sd] of [[m.h, gh, ga, 1], [m.a, ga, gh, 2]]) { const o = R[id]; if (!o || (side && side !== sd)) continue; o.p++; o.f += x; o.a += y; const k = x > y ? 'w' : x < y ? 'l' : 'd'; o[k]++; o.pts += k === 'w' ? 3 : k === 'd' ? 1 : 0; o.form.push([k, m.id]) } });
  const fb = l.sp === 'football';
  return _st[key] = Object.values(R).sort((x, y) => fb ? y.pts - x.pts || (y.f - y.a) - (x.f - x.a) || y.f - x.f : y.w / (y.p || 1) - x.w / (x.p || 1) || (y.f - y.a) - (x.f - x.a));
}
const _ld = {};
function leaders(lid) {
  const done = ALL.filter(m => m.lg === lid && m.st === 'ft'), k = lid + done.length; if (_ld[k]) return _ld[k]; const P = {};
  const g = id => P[id] ||= { id, pts: 0, ast: 0, reb: 0, yc: 0, rc: 0, pen: 0, gp: 0 };
  const games = {}; done.forEach(m => { games[m.h] = (games[m.h] || 0) + 1; games[m.a] = (games[m.a] || 0) + 1; for (const e of script(m)) { const t = e.s ? m.a : m.h; if (e.n && !e.og) { const x = g(t + '-' + e.p); x.pts += e.n; if (e.pen) x.pen++; if (e.q !== undefined) g(t + '-' + e.q).ast++ } else if (e.k === 'yc' || e.k === 'rc') g(t + '-' + e.p)[e.k]++; else if (e.k === 'miss3') g((e.rs ? m.a : m.h) + '-' + e.q).reb++ } });
  Object.values(P).forEach(x => x.gp = games[x.id.slice(0, x.id.lastIndexOf('-'))]); return _ld[k] = Object.values(P);
}
const teamMs = id => ALL.filter(m => m.h === id || m.a === id);
const resOf = (m, id) => { const s = score(m), x = m.h === id ? s.h - s.a : s.a - s.h; return x > 0 ? 'w' : x < 0 ? 'l' : 'd' };
function h2h(m) {
  const real = ALL.filter(x => x.st === 'ft' && x.id !== m.id && ((x.h === m.h && x.a === m.a) || (x.h === m.a && x.a === m.h))).reverse(), r = rng([m.h, m.a].sort().join()), old = [];
  for (let i = 0; i < 6; i++) { const sw = i % 2, x = { id: m.id + 'old' + i, sp: m.sp, lg: m.lg, h: sw ? m.a : m.h, a: sw ? m.h : m.a, st: 'ft', ko: 0, old: 1, t: dayDate(-200 - i * 150 - Math.floor(r() * 60)) }; old.push(x) }
  return real.concat(old).slice(0, 7);
}

// ---- xác suất & kèo ----
const pre = m => ({ ...m, st: 'ns', _f: null }); // trạng thái trước giờ bóng lăn
function fmatrix(m) {
  if (m.st === 'ft') m = pre(m);
  let [lh, la] = lam(m), s = score(m) || { h: 0, a: 0 }, f = m.st === 'live' ? Math.max(.004, 1 - cur(m) / 95) : 1; lh *= f; la *= f;
  const P = l => { let p = Math.exp(-l), a = [p]; for (let k = 1; k < 9; k++) a.push(p *= l / k); return a }, A = P(lh), B = P(la), G = [];
  for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) G.push([i + s.h, j + s.a, A[i] * B[j]]); G.tot = lh + la + s.h + s.a; G.df = lh - la; G.lead = s.h - s.a; return G;
}
const psum = (G, f) => G.reduce((x, g) => x + (f(g[0], g[1]) ? g[2] : 0), 0);
function probs(m) {
  if (m.st === 'ft') m = pre(m);
  if (m.sp === 'football') { const G = fmatrix(m), q = [psum(G, (h, a) => h > a), psum(G, (h, a) => h === a), psum(G, (h, a) => h < a)], t = q[0] + q[1] + q[2]; return q.map(x => x / t) }
  const S = SP[m.sp], D = diff(m), s = score(m) || { h: 0, a: 0 }, f = m.st === 'live' ? 1 - cur(m) / endOf(m) : 1, sc = { basketball: .16, hockey: 1, baseball: .55, amfootball: .2 }[m.sp] || 1.3, x = D * 2.1 * f + (s.h - s.a) * sc / Math.sqrt(Math.max(.05, f)) * (m.st === 'live' ? .7 : 0), p = clamp(1 / (1 + Math.exp(-x)), .015, .985); return [p, 0, 1 - p];
}
const price = p => clamp(.945 / Math.max(p, .001), 1.01, 101);
function odds(m, b = 0) { // {w:[..], hc:[line,h,a], ou:[line,o,u]}
  if (m.st === 'ft') m = pre(m);
  const j = b ? rng(m.id + 'b' + b) : null, J = x => clamp(+(x * (j ? .97 + j() * .06 : 1)).toFixed(2), 1.01, 101), p = probs(m);
  if (m.sp === 'football') {
    const G = fmatrix(m), hl = -Math.round(G.df * 2) / 2 || 0, ol = Math.max(.5, Math.floor(G.tot) + .5), c = psum(G, (h, a) => h - a - G.lead + hl > 0), pu = psum(G, (h, a) => h - a - G.lead + hl === 0), o = psum(G, (h, a) => h + a > ol);
    const ch = clamp(c / Math.max(.01, 1 - pu), .05, .95), po = clamp(o, .04, .96); return { w: p.map(x => J(price(x))), hc: [hl, J(price(ch)), J(price(1 - ch))], ou: [ol, J(price(po)), J(price(1 - po))] };
  }
  const S = SP[m.sp], D = diff(m), r = rng(m.id + 'ln' + Math.floor(cur(m) / endOf(m) * 40)), e = r() * .1 - .05, sets = S.kind === 'sets', s = score(m) || { h: 0, a: 0 }, f = m.st === 'live' ? 1 - cur(m) / endOf(m) : 1;
  const line = sets ? (D > 0 ? -1.5 : 1.5) : -(Math.round(D * { basketball: 11, hockey: 1.4, baseball: 1.8, amfootball: 9 }[m.sp] * f + (m.st === 'live' ? s.h - s.a : 0)) + .5), avg = sets ? { tennis: 22, volleyball: 178, badminton: 74, esports: 82, snooker: 7, tabletennis: 74 }[m.sp] : S.avg;
  return { w: [J(price(p[0])), null, J(price(p[2]))], hc: [line, J(1.86 + e), J(1.86 - e)], ou: [Math.round(sets ? avg : (m.st === 'live' ? s.h + s.a : 0) + avg * f) + .5, J(1.86 - e), J(1.86 + e)] };
}
const views = m => { const r = rng(m.id + 'v'), v = Math.round((LG[m.lg].top ? 4000 : 300) + r() * 6000); return v };

// ---- chạy trực tiếp ----
function tickMatch(m) { // trả về danh sách sự kiện mới
  const S = SP[m.sp], out = [];
  if (m.st === 'ns') { if (m.t <= Date.now()) { m.st = 'live'; m.c = 0; out.push({ k: 'start' }) } return out }
  if (m.st !== 'live') return out;
  if (m.ht) { if (--m.ht <= 0) { m.ht = 0; out.push({ k: 'h2' }) } return out }
  const a = cur(m), end = endOf(m); let b;
  if (S.kind === 'timed') {
    b = Math.min(end, a + S.v * (.7 + Math.random() * .6));
    if (m.sp === 'football' && a < 45 && b >= 45) { b = 45; m.ht = 12; out.push({ k: 'ht' }) }
    m.c = b; for (const e of script(m)) if (e.t > a && e.t <= b) out.unshift(e);
  } else {
    if (Math.random() > S.v) return out; m.c = b = Math.min(end, Math.floor(a) + 1); const x = script(m)[b], y = script(m)[b - 1];
    out.push({ k: 'pt', s: x.w, set: x.won[0] + x.won[1] > y.won[0] + y.won[1] });
  }
  if (b >= end) { m.st = 'ft'; out.push({ k: 'ft' }) } return out;
}

// ---- dựng toàn bộ lịch (để cuối file vì cần kịch bản và BXH) ----
for (const l of LEAGUES) {
  if (l.f === 'rr') roundRobin(l.teams).forEach((ps, r) => ps.forEach(([h, a], i) => mk(l, h, a, (r + 1 - l.cur) * l.gap + i % l.gap, { rd: r + 1, i })));
}
for (const l of LEAGUES) {
  if (l.f === 'ko') { const n = l.teams.length, o = [0]; while (o.length < n) { const k = o.length * 2; o.splice(0, o.length, ...o.flatMap(x => [x, k - 1 - x])) } buildKo(l, o.map(i => l.teams[i]), l.cur) }
  if (l.f === 'gk') {
    const g = l.teams.length / 4; l.groups = Array.from({ length: g }, (_, k) => l.teams.filter((_, i) => i % g === (Math.floor(i / g) % 2 ? g - 1 - k : k)));
    l.groups.forEach((ids, k) => roundRobin(ids).forEach((ps, r) => ps.forEach(([h, a], i) => mk(l, h, a, -7 - (5 - r) * 4 - (k + i) % 2, { rd: r + 1, i: 'abcd'[k] + i, g: k }))));
    const q = l.groups.map((_, k) => standings(l.id, 0, k).slice(0, 2).map(x => x.id)), s = [];
    for (let k = 0; k < g; k += 2) s.push(q[k][0], q[k + 1][1]); for (let k = 0; k < g; k += 2) s.push(q[k + 1][0], q[k][1]);
    buildKo(l, s, 0);
  }
}
ALL.sort((a, b) => a.t - b.t);
