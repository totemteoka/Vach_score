// Điều hướng, sự kiện, vòng lặp trực tiếp
let R = { p: '', id: '' }; const SCR = {}, PG = { matches: pMatches, leagues: pLeagues, league: pLeague, team: pTeam, player: pPlayer, match: pMatch, favs: pFavs, news: pNews, article: pArticle, tips: pTips, rankings: pRank, more: pMore };
function route() { const h = location.hash.slice(1), i = h.indexOf('-'), p = i < 0 ? h : h.slice(0, i); return PG[p] ? { p, id: i < 0 ? '' : h.slice(i + 1) } : { p: 'matches', id: '' } }
function render(keep) {
  const n = route(), nw = n.p !== R.p || n.id !== R.id, y = scrollY; if (nw) { if (R.p) SCR[R.p + R.id] = LASTY; if (['match', 'league', 'team'].includes(n.p) && !keep) S.tab[n.p] = undefined } R = n;
  const v = PG[n.p](n.id), sp = v.sp || S.sp, ts = keep ? $$('.band .scroll').map(x => x.scrollLeft) : [];
  document.documentElement.style.setProperty('--sp', SP[sp].c); document.documentElement.lang = S.lang; document.documentElement.style.colorScheme = S.theme === 'auto' ? '' : S.theme;
  header(n.p); $('#view').innerHTML = band(v.band, sp, 'b-' + n.p) + `<main class="wrap p-${n.p}">${v.body}</main>`; $$('.band .scroll').forEach((x, i) => { if (ts[i]) x.scrollLeft = ts[i] }); v.after?.();
  if (nw) scrollTo(0, SCR.back ? SCR[n.p + n.id] || 0 : 0); else scrollTo(0, y); SCR.back = false; LASTY = scrollY; pinH(); adH(); window.VachApp && setTimeout(appBar, 350);
  $('#ftx').textContent = L('Bản demo. Tỉ số, cầu thủ, tỉ lệ và tin tức đều là dữ liệu giả lập, không phải kết quả thật.', 'Demo build. Scores, players, odds and news are simulated, not real results.'); save();
}
// Trong app Android: thanh trạng thái đổi màu theo môn
const appBar = () => { if (!window.VachApp) return; const x = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d'); x.fillStyle = getComputedStyle($('#top')).backgroundColor; x.fillRect(0, 0, 1, 1); const [r, g, b] = x.getImageData(0, 0, 1, 1).data; VachApp.bar(r, g, b) };
let LASTY = 0; addEventListener('scroll', () => { LASTY = scrollY }, { passive: true });
addEventListener('popstate', () => { SCR.back = !CLK; CLK = false }); addEventListener('hashchange', () => { const d = $('#dlg'); if (d.open) d.close(); render() }); let CLK = false;
const setK = (k, v) => { v = v === 'true' ? true : v === 'false' ? false : v; if (k === 'speed') v = +v; if (k.startsWith('tab.')) S.tab[k.slice(4)] = v; else S[k] = v };
const notesH = () => S.notes.length ? `<ul class="nt">${S.notes.slice().reverse().map(n => `<li><a href="#match-${n.m}"><span class="nk ${n.k}"></span><span>${n.h}<small>${ago(n.t)}</small></span></a></li>`).join('')}</ul>` : `<p class="hint">${L('Chưa có thông báo. Theo dõi một trận đang đá để nhận tin bàn thắng, thẻ phạt.', 'No alerts yet. Follow a live match to get goals and cards.')}</p>`;
const ACT = {
  fav(b) { const { k, id } = b.dataset, a = S.fav[k], i = a.indexOf(id); i < 0 ? a.push(id) : a.splice(i, 1); $$(`.star[data-k="${k}"][data-id="${id}"]`).forEach(x => x.setAttribute('aria-pressed', i < 0)); $$('[data-live]').forEach(x => x._h = null); $('#list') && ($('#list')._h = null); save(); toast(i < 0 ? L('Đã theo dõi', 'Following') : L('Đã bỏ theo dõi', 'Unfollowed')); if (R.p === 'favs') render(1) },
  sport(b) { S.sp = b.dataset.v; S.mk = 'w'; render(1) }, day(b) { S.day = +b.dataset.v; if (S.flt !== 'all') S.flt = 'all'; render(1) },
  set(b) { setK(b.dataset.k, b.dataset.v); if (['flt', 'byTime', 'oddsOn'].includes(b.dataset.k) && R.p === 'matches') { drawList(); save() } else render(1) },
  toggle(b) { const k = b.dataset.k.split('.'), l = k.pop(), o = k.reduce((a, x) => a[x], S); o[l] = o[l] ? 0 : 1; b.setAttribute('aria-checked', !!o[l]); save(); if (l === 'sound') beep() },
  tab(b) { S.tab[b.dataset.k] = b.dataset.v; render(1); const t = $('.tabs'); if (t && t.getBoundingClientRect().top < 0) scrollTo(0, scrollY + t.getBoundingClientRect().top - 60); const a = $('.tabs [aria-current=true]'); if (a) { a.focus({ preventScroll: true }); a.parentNode.scrollLeft = a.offsetLeft - 60 } },
  back() { history.length > 1 && LASTR ? history.back() : location.hash = 'matches' }, close() { $('#dlg').close() },
  search() { openDlg(L('Tìm kiếm', 'Search'), `<label class="in">${ic('search')}<input id="q" type="search" autocomplete="off" placeholder="${L('Đội, giải, cầu thủ', 'Team, league, player')}"></label><div id="qr">${searchRes('')}</div>`, 'top'); $('#q').focus() },
  q(b) { $('#q').value = b.dataset.v; $('#qr').innerHTML = searchRes(b.dataset.v) },
  notes() { openDlg(L('Thông báo', 'Notifications'), notesH(), 'side'); S.seen = Date.now(); save(); header(R.p) },
  cal() { S.cm = 0; calDlg() }, cm(b) { S.cm += +b.dataset.v; calDlg() }, cday(b) { S.day = +b.dataset.v; $('#dlg').close(); render() },
  lgfilter() { openDlg(L('Lọc giải', 'Filter leagues'), `<div class="chk">${SPORT_LG(S.sp).map(l => `<label><input type="checkbox" data-lg="${l.id}" ${S.hide.includes(l.id) ? '' : 'checked'}>${flag(l.co)}<span>${esc(l.n)}</span></label>`).join('')}</div><button class="pri wide" data-act="close">${L('Xong', 'Done')}</button>`) },
  vote(b) { S.votes[R.id] = +b.dataset.v; render(1) }, replay(b) { replay(M[R.id], +b.dataset.i) },
  say(b) { say(b.dataset.v) }, share() { const u = location.href; navigator.clipboard?.writeText(u).then(() => toast(L('Đã chép link trận đấu', 'Match link copied')), () => toast(esc(u))) },
};
let LASTR = 0;
const say = x => { x = x.trim(); if (!x) return; const m = M[R.id]; pushChat(m, { u: S.name || L('Bạn', 'You'), x, t: Date.now(), me: 1 }); if (Math.random() < .7) setTimeout(() => pushChat(m, chatLine(m)), 1800) };
function calDlg() { const b = new Date(DAY0.getFullYear(), DAY0.getMonth() + S.cm, 1), n = new Date(b.getFullYear(), b.getMonth() + 1, 0).getDate(), o = (b.getDay() + 6) % 7, has = new Set(ALL.filter(m => m.sp === S.sp).map(m => m.d)); openDlg(L('Chọn ngày', 'Pick a date'), `<div class="cmh"><button class="ib" data-act="cm" data-v="-1" aria-label="${L('Tháng trước', 'Previous month')}">${ic('back')}</button><b>${L('Tháng ', '')}${b.getMonth() + 1}/${b.getFullYear()}</b><button class="ib" data-act="cm" data-v="1" aria-label="${L('Tháng sau', 'Next month')}">${ic('next')}</button></div><div class="cg">${(S.lang === 'vi' ? ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'] : ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']).map(x => `<small>${x}</small>`).join('')}${'<i></i>'.repeat(o)}${Array.from({ length: n }, (_, i) => { const d = Math.round((new Date(b.getFullYear(), b.getMonth(), i + 1) - DAY0) / 864e5); return `<button data-act="cday" data-v="${d}" aria-pressed="${d === S.day}" class="${d === 0 ? 'td' : ''} ${has.has(d) ? 'has' : ''}">${i + 1}</button>` }).join('')}</div>`) }
addEventListener('click', e => { if (e.target.id === 'dlg') return e.target.close(); const a = e.target.closest('a[href^="#"]'); if (a) { CLK = true; LASTR = 1; if (a.hash === location.hash) $('#dlg').open && $('#dlg').close(); return } const b = e.target.closest('[data-act]'); if (b && !b.disabled) { e.preventDefault(); ACT[b.dataset.act](b) } });
addEventListener('input', e => { const t = e.target; if (t.id === 'q') $('#qr').innerHTML = searchRes(t.value); if (t.id === 'lgq') { const k = t.value.toLowerCase().trim(); $$('#lgl [data-q]').forEach(x => x.hidden = !x.dataset.q.includes(k)) } });
addEventListener('change', e => { const t = e.target; if (t.tagName === 'SELECT') { setK(t.dataset.k, t.value); t.id === 'mk' ? (drawList(), save()) : render(1) } if (t.dataset.lg) { const l = t.dataset.lg; S.hide = S.hide.filter(x => x !== l); if (!t.checked) S.hide.push(l); drawList(); save() } });
addEventListener('submit', e => { e.preventDefault(); if (e.target.id === 'cf') { say($('#ci').value); $('#ci').value = '' } if (e.target.id === 'nf') { S.name = $('#nm').value.trim(); render(1); toast(L('Đã lưu tên', 'Name saved')) } if (e.target.id === 'ff') { S.coll.push({ t: Date.now(), x: $('#fbk').value }); e.target.reset(); save(); toast(L('Đã lưu góp ý trên máy này (bản demo chưa gửi đi đâu)', 'Feedback saved on this device (demo, not sent)')) } });

function notify(m, e) {
  if (S.scope !== 'all' && !follows(m) && !isFav('l', m.lg)) return; const s = score(m), t = e.s !== undefined ? esc(tn(e.s ? m.a : m.h)) : '', li = `${esc(tn(m.h))} <b>${s ? s.h + '-' + s.a : 'v'}</b> ${esc(tn(m.a))}`; let k, h; const hi = ['basketball', 'esports'].includes(m.sp) || SP[m.sp].kind === 'sets';
  if (e.k === 'goal' || (e.k === 'pts' && !hi)) { k = 'goal'; h = `<b>${m.sp === 'football' || m.sp === 'hockey' ? L('Bàn thắng', 'Goal') : L('Ghi điểm', 'Score')}: ${t}</b> ${clock(m)}<br>${li}` } else if (e.set) { k = 'goal'; h = `<b>${L('Thắng', 'Wins')} ${m.sp === 'snooker' ? 'frame' : m.sp === 'esports' ? 'map' : 'set'}: ${t}</b><br>${li}` } else if (e.k === 'yc' || e.k === 'rc') { k = 'card'; h = `<b>${e.k === 'yc' ? L('Thẻ vàng', 'Yellow card') : L('Thẻ đỏ', 'Red card')}: ${t}</b> ${clock(m)}<br>${li}` } else if (e.k === 'cor') { k = 'corner'; h = `<b>${L('Phạt góc', 'Corner')}: ${t}</b> ${clock(m)}<br>${li}` } else if (e.k === 'start') { k = 'start'; h = `<b>${L('Trận đấu bắt đầu', 'Match started')}</b><br>${li}` } else if (e.k === 'lineup') { k = 'lineup'; h = `<b>${L('Đã có đội hình', 'Line-ups are out')}</b><br>${esc(tn(m.h))} v ${esc(tn(m.a))}` } else if (e.k === 'ft') { k = 'end'; h = `<b>${L('Kết thúc', 'Full time')}</b><br>${li}` } else return;
  if (!S.nt[k]) return; S.notes.push({ k, h, m: m.id, t: Date.now() }); S.notes = S.notes.slice(-60); if (S.popup && !(R.p === 'match' && R.id === m.id)) toast(`${crest(e.s ? m.a : m.h, 30)}<span>${h}</span>`, '#match-' + m.id, k + (e.k === 'rc' ? ' rcx' : '')); if (k === 'goal' || k === 'end') beep(k === 'goal' ? 3 : 1); save(); header(R.p);
}
let TK = 0; const LUP = new Set();
function tick() {
  TK++; let st = false; const ms = ALL.filter(m => m.st === 'live' || (m.st === 'ns' && m.d === 0));
  for (const m of ms) {
    const was = m.st; let ev = []; for (let i = 0; i < S.speed; i++) ev.push(...tickMatch(m)); if (m.st !== was) st = true;
    if (m.st === 'ns' && m.sp === 'football' && m.t - Date.now() < 36e5 && !LUP.has(m.id)) { LUP.add(m.id); if (TK > 1) ev.push({ k: 'lineup' }) }
    if (was === 'ns' && m.st === 'ns') { ev.forEach(e => notify(m, e)); continue }
    ev.forEach(e => notify(m, e)); vidEv(m, ev); const g = ev.find(e => e.n || e.k === 'pt'), big = ev.find(e => e.k === 'goal' || e.set);
    $$(`[data-live="${m.id}"]`).forEach(x => { setH(x, x.dataset.r === 'big' ? bigS(m) : rowIn(m, JSON.parse(x.dataset.o || '{}'))); if (big || (g?.n && m.sp !== 'basketball')) { x.classList.remove('flash'); void x.offsetWidth; x.classList.add('flash') } });
    trk(m, g || ev.find(e => e.s !== undefined)); if (R.p === 'match' && R.id === m.id) { updMatch(m); if (big) pushChat(m, chatLine(m, big)); else if (Math.random() < .22) pushChat(m, chatLine(m)) }
  }
  if (R.p === 'matches') { setH($('#hots'), hotCards()); if (st) { drawList(); setH($('#right'), sideR()) } } else if (st && ['favs', 'match'].includes(R.p) && !document.activeElement?.matches('input,textarea')) { if (R.p === 'favs' || (M[R.id]?.st !== R.st)) render(1) } R.st = M[R.id]?.st; pinH();
}
// ghi thông báo ban đầu từ các bàn thắng đã có của trận đang theo dõi
if (!S.notes.length) { ALL.filter(m => live(m) && follows(m) && m.sp === 'football').forEach(m => { let h = 0, a = 0; evs(m).filter(e => e.k === 'goal').forEach(e => { e.s ? a++ : h++; S.notes.push({ k: 'goal', m: m.id, t: Date.now() - (cur(m) - e.t) * 6e4, h: `<b>${L('Bàn thắng', 'Goal')}: ${esc(tn(e.s ? m.a : m.h))}</b> ${Math.floor(e.t) + 1}'<br>${esc(tn(m.h))} <b>${h}-${a}</b> ${esc(tn(m.a))}` }) }) }); S.notes.sort((a, b) => a.t - b.t) }
addEventListener('DOMContentLoaded', () => { render(); R.st = M[R.id]?.st; tick(); setInterval(tick, 2000) });
let RW = innerWidth >= 1080; addEventListener('resize', () => { const w = innerWidth >= 1080; if (w !== RW) { RW = w; if (R.p === 'match') render(1) } });
