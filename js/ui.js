// Trạng thái người dùng, đa ngữ, icon, huy hiệu, hàng trận đấu, hộp thoại
const STORE = 'vach-v1';
const DEF = { lang: 'vi', theme: 'auto', fmt: 'dec', mk: 'w', oddsOn: innerWidth >= 700, sp: 'football', day: 0, flt: 'all', byTime: false, hide: [], fav: null, nt: { start: 1, goal: 1, card: 1, corner: 0, lineup: 1, end: 1 }, popup: 1, sound: 0, scope: 'fav', speed: 1, votes: {}, name: '', tab: {}, coll: [], notes: [], seen: 0, vid: 'v', coins: 300, unl: [], tf: [], ck: '', pin: '' };
let S = { ...DEF }; try { S = { ...DEF, ...JSON.parse(localStorage.getItem(STORE) || '{}'), day: 0, tab: {} } } catch { }
const save = () => { try { localStorage.setItem(STORE, JSON.stringify(S)) } catch { } };
const L = (vi, en) => S.lang === 'vi' ? vi : en;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const live = m => m.st === 'live';
const spn = s => L(SP[s].vi, SP[s].en), con = c => L(CO[c][0], CO[c][1]), tn = id => T[id].nat ? con(T[id].co) : T[id].n, tcode = id => T[id].nat ? T[id].co.toUpperCase() : T[id].ind ? T[id].n.split(' ').pop() : T[id].code;
const hm = t => t.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', hour12: false });
const dm = t => String(t.getDate()).padStart(2, 0) + '/' + String(t.getMonth() + 1).padStart(2, 0), dmy = t => dm(t) + '/' + t.getFullYear();
const wd = t => L(['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'], ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'])[t.getDay()];
const dayName = d => d === 0 ? L('Hôm nay', 'Today') : d === -1 ? L('Hôm qua', 'Yesterday') : d === 1 ? L('Ngày mai', 'Tomorrow') : wd(dayDate(d)) + ' ' + dm(dayDate(d));
if (!S.fav) { const f = ALL.filter(m => m.d === 0 && live(m)); S.fav = { m: ['epl', 'vl1', 'nba'].map(l => f.find(m => m.lg === l)?.id).filter(Boolean), t: ['epl-ars', 'vl1-hno'], l: ['epl', 'vl1'], p: ['epl-ars-18'] } }
const isFav = (k, id) => S.fav[k].includes(id);
const follows = m => isFav('m', m.id) || isFav('t', m.h) || isFav('t', m.a);

const P = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/>', bell: '<path d="M6 16V10a6 6 0 0 1 12 0v6l2 2H4zM10 21h4"/>', gear: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>', back: '<path d="m14 5-7 7 7 7"/>', next: '<path d="m10 5 7 7-7 7"/>', down: '<path d="m5 9 7 7 7-7"/>',
  cal: '<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/>', cup: '<path d="M7 4h10v6a5 5 0 0 1-10 0zM7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3M12 15v4M8 20h8"/>', news: '<path d="M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M7 9h7M7 13h7"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', more: '<path d="M4 7h16M4 12h16M4 17h16"/>', x: '<path d="m6 6 12 12M18 6 6 18"/>', share: '<path d="M12 15V4M8 8l4-4 4 4M5 13v7h14v-7"/>',
  whistle: '<circle cx="9" cy="14" r="5"/><path d="M9 9h12v4h-7M5 4l1 3M10 3v3"/>', list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h1M3 12h1M3 18h1"/>', chart: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>', play: '<path d="M8 5v14l11-7z" fill="currentColor"/>', send: '<path d="M4 12 20 4l-5 16-3-7z"/>', tune: '<path d="M4 6h16M7 12h10M10 18h4"/>', corner: '<path d="M5 21V3l10 4-10 4"/>', swap: '<path d="M7 4v14M3 14l4 4 4-4M17 20V6M13 10l4-4 4 4"/>', check: '<path d="m5 12 5 5 9-10"/>',
  football: '<circle cx="12" cy="12" r="9"/><path d="m12 8 4 3-1.500 4.500h-5L8 11zM12 3v5M20.500 9.500 16 11M17.500 19l-3-3.500M6.500 19l3-3.500M3.500 9.500 8 11"/>', basketball: '<circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18M6 5.500c4 4 4 9 0 13M18 5.500c-4 4-4 9 0 13"/>', tennis: '<circle cx="12" cy="12" r="9"/><path d="M6 5.500c4 4 4 9 0 13M18 5.500c-4 4-4 9 0 13"/>', volleyball: '<circle cx="12" cy="12" r="9"/><path d="M12 12c0-5 3-7 7-6M12 12c-4 2-8 1-8.800-1M12 12c4 3 4 6 2 8.800M8 4c2 2 3.500 4 4 8"/>', badminton: '<path d="M6 21a3 3 0 0 1-3-3l3-3 3 3zM6 15 11 3M9 18 21 13M7.500 16.500 17 7M8 10l6 6"/>', esports: '<path d="M7 8h10a5 5 0 0 1 4 8c-1 2-3 1-4-1H7c-1 2-3 3-4 1a5 5 0 0 1 4-8zM7 11v3M5.500 12.500h3M16 11.500h.1M18 13.500h.1"/>', hockey: '<path d="M18 3 11 17c-1 2-2 2-4 2H3v-3h4c1 0 1.500 0 2-1zM15 19h6"/>', baseball: '<circle cx="12" cy="12" r="9"/><path d="M5 6c3 4 3 8 0 12M19 6c-3 4-3 8 0 12M6 9l2-.5M6 15l2 .5M18 9l-2-.5M18 15l-2 .5"/>', amfootball: '<path d="M4 20C2 11 11 2 20 4c2 9-7 18-16 16zM8 16l8-8M10 11l3 3M12 9l3 3"/>', snooker: '<circle cx="8" cy="15" r="5"/><circle cx="17" cy="16" r="4"/><circle cx="13" cy="7" r="4"/>', tabletennis: '<path d="M14 15 7 8a5 5 0 0 1 9-3 5 5 0 0 1 2 8c-1 1-3 1-4 2zM13 14l-1 1 3 6 2-1-2-6M7 8l7 7"/><circle cx="5" cy="17" r="2"/>',
};
const ic = (n, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;
const star = (k, id, cls = '') => `<button class="star ${cls}" data-act="fav" data-k="${k}" data-id="${id}" aria-pressed="${isFav(k, id)}" aria-label="${L('Theo dõi', 'Follow')}"><svg viewBox="0 0 24 24"><path d="m12 3 2.700 5.800 6.300.7-4.700 4.300 1.300 6.200-5.600-3.200L6.400 20l1.300-6.200L3 9.500l6.300-.7z"/></svg></button>`;
const starP = (x, y, r) => Array.from({ length: 10 }, (_, i) => { const a = Math.PI * i / 5 - Math.PI / 2, q = i % 2 ? r * .4 : r; return (x + q * Math.cos(a)).toFixed(1) + ',' + (y + q * Math.sin(a)).toFixed(1) }).join(' ');
const flagIn = (c, w, h) => { const [a, b] = CO[c][2].split('|'), v = a[0] === 'v', cs = a.slice(2).split(',').map(x => '#' + x.replace('#', '')), n = cs.length; let s = cs.map((k, i) => v ? `<rect x="${w * i / n}" width="${w / n + .3}" height="${h}" fill="${k}"/>` : `<rect y="${h * i / n}" width="${w}" height="${h / n + .3}" fill="${k}"/>`).join(''); if (b) { const k = b.slice(1); s += b[0] === '*' ? `<polygon points="${starP(w / 2, h / 2, h * .34)}" fill="${k}"/>` : b[0] === 'o' ? `<circle cx="${w / 2}" cy="${h / 2}" r="${h * .27}" fill="${k}"/>` : b[0] === '+' ? `<path d="M${w / 2} 0v${h}M0 ${h / 2}h${w}" stroke="${k}" stroke-width="${h * .2}"/>` : `<rect width="${w * .45}" height="${h * .55}" fill="${k}"/>` } return s };
const flag = c => `<svg class="flag" viewBox="0 0 20 14" role="img" aria-label="${con(c)}">${flagIn(c, 20, 14)}</svg>`;
function crest(id, z = 20) {
  const t = T[id]; if (!t) return `<span class="crest tbd" style="width:${z}px;height:${z}px">?</span>`;
  const o = `<svg class="crest" width="${z}" height="${z}" viewBox="0 0 24 24" aria-hidden="true">`;
  if (t.nat) return o + `<g clip-path="url(#cc)"><g transform="translate(-5.500 0)">${flagIn(t.co, 35, 24)}</g></g><circle cx="12" cy="12" r="11.500" fill="none" stroke="#0003"/></svg>`;
  if (t.ind) return o + `<circle cx="12" cy="12" r="12" fill="${t.c1}"/><circle cx="12" cy="9.500" r="4" fill="${t.c2}"/><path d="M4 22a8 8 0 0 1 16 0z" fill="${t.c2}"/></svg>`;
  const k = hash(id) % 5, c = t.c2, pat = [`<rect x="12" width="12" height="24" fill="${c}"/>`, `<path d="M8 0v24M16 0v24" stroke="${c}" stroke-width="3.500"/>`, `<path d="M0 4 24 20" stroke="${c}" stroke-width="6"/>`, `<path d="M0 8h24M0 16h24" stroke="${c}" stroke-width="3.500"/>`, `<circle cx="12" cy="11" r="5" fill="${c}"/>`][k];
  return o + `<g clip-path="url(#cs)"><rect width="24" height="24" fill="${t.c1}"/>${pat}</g><path d="M3 2h18v10c0 6-5 9-9 11-4-2-9-5-9-11z" fill="none" stroke="#0005" stroke-width="1.200"/></svg>`;
}
const lgIc = l => `<span class="lgi" style="--c:${SP[l.sp].c}">${flag(l.co)}</span>`;
// Mặt sân từng môn, viewBox 200x100
const SURF = {
  football: '<rect x="4" y="4" width="192" height="92"/><path d="M100 4v92M4 24h30v52H4M4 38h11v24H4M196 24h-30v52h30M196 38h-11v24h11M34 40a13 13 0 0 1 0 20M166 40a13 13 0 0 0 0 20M4 8a4 4 0 0 0 4-4M196 8a4 4 0 0 1-4-4M4 92a4 4 0 0 1 4 4M196 92a4 4 0 0 0-4 4"/><circle cx="100" cy="50" r="17"/>',
  basketball: '<rect x="4" y="4" width="192" height="92"/><path d="M100 4v92M4 34h38v32H4M196 34h-38v32h38M4 11h20a40 40 0 0 1 0 78H4M196 11h-20a40 40 0 0 0 0 78h20M42 38a12 12 0 0 1 0 24M158 38a12 12 0 0 0 0 24"/><circle cx="100" cy="50" r="13"/><circle cx="13" cy="50" r="3"/><circle cx="187" cy="50" r="3"/>',
  tennis: '<rect x="14" y="10" width="172" height="80"/><path d="M14 21h172M14 79h172M55 21v58M145 21v58M55 50h90M100 4v92"/>', volleyball: '<rect x="14" y="10" width="172" height="80"/><path d="M100 2v96M72 10v80M128 10v80"/>', badminton: '<rect x="14" y="10" width="172" height="80"/><path d="M14 17h172M14 83h172M100 4v92M75 10v80M125 10v80M22 10v80M178 10v80M22 50h53M125 50h53"/>',
  tabletennis: '<rect x="20" y="14" width="160" height="72"/><path d="M100 6v88M20 50h160"/>', hockey: '<rect x="4" y="4" width="192" height="92" rx="24"/><path d="M100 4v92M70 4v92M130 4v92M18 8v84M182 8v84"/><circle cx="100" cy="50" r="13"/><circle cx="40" cy="28" r="10"/><circle cx="40" cy="72" r="10"/><circle cx="160" cy="28" r="10"/><circle cx="160" cy="72" r="10"/>',
  baseball: '<path d="M100 94 20 30A110 110 0 0 1 180 30z"/><path d="m100 94 26-24-26-24-26 24zM62 63a48 48 0 0 1 76 0"/><circle cx="100" cy="71" r="4"/>', amfootball: '<rect x="4" y="8" width="192" height="84"/><path d="M22 8v84M178 8v84M37.600 8v84M53.200 8v84M68.800 8v84M84.400 8v84M100 8v84M115.600 8v84M131.200 8v84M146.800 8v84M162.400 8v84"/>', snooker: '<rect x="8" y="6" width="184" height="88" rx="4"/><path d="M48 6v88M48 34a16 16 0 0 0 0 32"/><circle cx="8" cy="6" r="4"/><circle cx="100" cy="5" r="4"/><circle cx="192" cy="6" r="4"/><circle cx="8" cy="94" r="4"/><circle cx="100" cy="95" r="4"/><circle cx="192" cy="94" r="4"/>',
  esports: '<rect x="4" y="4" width="192" height="92"/><path d="M4 74h18v22M196 26h-18V4M22 80 178 20M14 74V14h150M186 26v60H36M60 96C80 60 120 40 140 4"/>',
};
const surf = (sp, x = '') => `<svg class="surf" viewBox="0 0 200 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g>${SURF[sp]}</g>${x}</svg>`;

const fo = d => { if (d == null) return ''; const n = d - 1; return S.fmt === 'dec' ? d.toFixed(2) : S.fmt === 'hk' ? n.toFixed(2) : S.fmt === 'my' ? (n <= 1 ? n : -1 / n).toFixed(2) : n >= 1 ? '+' + Math.round(n * 100) : '-' + Math.round(100 / Math.max(n, .01)) };
const sg = n => n > 0 ? '+' + n : String(n);
const LASTO = {};
function ocell(m, key, v, pre = '') { const k = m.id + key, o = LASTO[k]; let c = ''; if (live(m) && o && o.v !== v) { o.c = v > o.v ? 'up' : 'dn'; o.v = v } else if (!o) LASTO[k] = { v }; c = live(m) && LASTO[k].c || ''; return `<span class="o ${c}">${pre ? `<i>${pre}</i>` : ''}${fo(v)}</span>` }
function rowOdds(m) {
  const o = odds(m), k = S.mk; if (m.st === 'ft' && !S.oddsOn) return '';
  if (k === 'w') return ocell(m, 'w0', o.w[0]) + (o.w[1] ? ocell(m, 'w1', o.w[1]) : '') + ocell(m, 'w2', o.w[2]);
  if (k === 'hc') return `<span class="o ln">${sg(o.hc[0])}</span>` + ocell(m, 'h1', o.hc[1]) + ocell(m, 'h2', o.hc[2]);
  return `<span class="o ln">${o.ou[0]}</span>` + ocell(m, 'o1', o.ou[1]) + ocell(m, 'o2', o.ou[2]);
}
const OH = () => ({ w: SP[S.sp].draw ? ['1', 'X', '2'] : ['1', '2'], hc: [L('Chấp', 'Hcp'), L('Nhà', 'H'), L('Khách', 'A')], ou: [L('Mốc', 'Line'), L('Tài', 'O'), L('Xỉu', 'U')] })[S.mk];
const cards = (m, s) => { if (m.sp !== 'football' || m.st === 'ns') return ''; const n = evs(m).filter(e => e.k === 'rc' && e.s === s).length; return n ? `<b class="rc">${n}</b>` : '' };
function rowIn(m, o = {}) {
  const s = score(m), lv = live(m), fb = m.sp === 'football', w = m.st === 'ft' ? (s.h > s.a ? 0 : s.a > s.h ? 1 : -1) : -1, set = SP[m.sp].kind === 'sets';
  let mid = '';
  if (s && fb) { const ht = s.per[0], ck = evs(m).filter(e => e.k === 'cor'); mid = `<span class="meta">${cur(m) >= 45 ? `<span>${L('H1', 'HT')} ${ht[0]}-${ht[1]}</span>` : ''}<span>${ic('corner')}${ck.filter(e => !e.s).length}-${ck.filter(e => e.s).length}</span></span>` }
  else if (s) { const pp = s.per.slice(-5); mid = `<span class="pers">${pp.map((p, i) => { const l = lv && i === pp.length - 1; return `<span class="${l ? 'now' : ''}"><i class="${p[0] > p[1] ? 'hi' : ''}">${p[0]}</i><i class="${p[1] > p[0] ? 'hi' : ''}">${p[1]}</i></span>` }).join('')}${m.sp === 'tennis' && lv ? `<span class="tp"><i>${tpt(m, 0)}</i><i>${tpt(m, 1)}</i></span>` : ''}</span>` }
  const nm = (id, i) => `<span class="tm ${w === i ? 'win' : w >= 0 ? 'lose' : ''}">${crest(id, 20)}<span class="nm">${esc(tn(id))}</span>${cards(m, i)}${set && lv && s.srv === i && m.sp !== 'esports' ? '<b class="srv"></b>' : ''}</span>`;
  return `<a class="ma" href="#match-${m.id}"><span class="tc"><b class="${lv ? 'lv' : ''}">${m.st === 'ns' ? hm(m.t) : clock(m)}</b>${o.date ? `<small>${dm(m.t)}</small>` : m.st !== 'ns' ? `<small>${hm(m.t)}</small>` : ''}</span><span class="tms">${o.lg ? `<small class="rl">${flag(LG[m.lg].co)}${esc(LG[m.lg].n)}</small>` : ''}${nm(m.h, 0)}${nm(m.a, 1)}</span>${mid}<span class="sc ${lv ? 'lv' : ''}">${s ? `<b class="${w === 1 ? 'dim' : ''}">${s.h}</b><b class="${w === 0 ? 'dim' : ''}">${s.a}</b>` : '<b class="dim">–</b><b class="dim">–</b>'}</span></a>${o.odds === false || !S.oddsOn ? '' : `<span class="od ${S.mk === 'w' && !SP[m.sp].draw ? 'n2' : ''}">${rowOdds(m)}</span>`}${o.res ? `<span class="fb ${o.res}">${FL(o.res)}</span>` : star('m', m.id)}`;
}
const FL = k => ({ w: L('T', 'W'), d: L('H', 'D'), l: L('B', 'L') })[k];
const row = (m, o = {}) => `<div class="mr ${S.oddsOn && o.odds !== false ? 'hasod' : ''}" data-live="${m.id}" data-o='${JSON.stringify(o)}'>${rowIn(m, o)}</div>`;
const setH = (el, h) => { if (!el || el._h === h) return; const sc = $$('.scroll', el).map(x => x.scrollLeft), a = document.activeElement, f = a && el.contains(a) && a.id; el.innerHTML = h; el._h = h; $$('.scroll', el).forEach((x, i) => { if (sc[i]) x.scrollLeft = sc[i] }); if (f) document.getElementById(f)?.focus() };
const seg = (key, opts, cur, cls = '') => `<div class="seg ${cls}" role="group">${opts.map(([v, t]) => `<button data-act="set" data-k="${key}" data-v="${v}" aria-pressed="${String(v) === String(cur)}">${t}</button>`).join('')}</div>`;
const tabsBar = (key, opts, cur) => `<nav class="tabs scroll">${opts.map(([v, t, c]) => `<button class="${c || ''}" data-act="tab" data-k="${key}" data-v="${v}" aria-current="${v === cur}">${t}</button>`).join('')}</nav>`;
const empty = (t, h = '') => `<div class="empty">${surf(S.sp)}<b>${t}</b>${h ? `<p>${h}</p>` : ''}</div>`;
const card = (t, b, x = '', c = '') => `<section class="card ${c}">${t ? `<h2>${t}${x}</h2>` : ''}${b}</section>`;
const form = (f, n = 5) => `<span class="form">${f.slice(-n).map(([k, id]) => `<a class="fb ${k}" href="#match-${id}">${FL(k)}</a>`).join('')}</span>`;
const pname = p => `<a href="#player-${p.id}">${esc(p.n)}</a>`;
const lum = c => { const v = hex(c).map(x => (x /= 255) <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2] }, inkOn = (bg, fg) => { const a = lum(bg), b = lum(fg); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05) >= 3 ? fg : a > .3 ? '#111' : '#fff' };
const ava = (p, z = 36) => { const t = T[p.tid]; return `<span class="ava" style="width:${z}px;height:${z}px;background:${t.c1};color:${inkOn(t.c1, t.c2)};font-size:${z * .42}px">${p.num}</span>` };

function openDlg(title, body, cls = '') { const d = $('#dlg'); d.className = cls; d.innerHTML = `<header><h2>${title}</h2><button class="ib" data-act="close" aria-label="${L('Đóng', 'Close')}">${ic('x')}</button></header><div class="db">${body}</div>`; if (!d.open) d.showModal() }
let AC; function beep(n = 2) { if (!S.sound) return; try { AC ||= new AudioContext(); for (let i = 0; i < n; i++) { const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + i * .16; o.frequency.value = 660 + i * 220; g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .15); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + .16) } } catch { } }
function toast(h, href = '', cls = '') { const b = $('#toasts'), a = document.createElement(href ? 'a' : 'div'); a.className = 'toast ' + cls; if (href) a.href = href; a.innerHTML = h; b.append(a); while (b.children.length > (innerWidth < 700 ? 1 : 3)) b.firstChild.remove(); setTimeout(() => a.remove(), 5200) }
