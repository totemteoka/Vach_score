// Dữ liệu nền: môn, quốc gia, giải, đội. Tên giải/đội là thật để dễ demo; VĐV, tỉ số, kèo đều là giả lập.
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) } return h >>> 0 };
const rng = s => { let a = hash(s); return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } };
const pick = (r, a) => a[Math.floor(r() * a.length)];
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

// kind timed: P hiệp, mỗi hiệp U đơn vị. kind sets: thắng N set, mỗi set tới `to` điểm.
const SPORTS = [
  { id: 'football', vi: 'Bóng đá', en: 'Football', c: '#1d6b3a', kind: 'timed', P: 2, U: 45, v: .35, avg: 2.7, draw: 1 },
  { id: 'basketball', vi: 'Bóng rổ', en: 'Basketball', c: '#b14a16', kind: 'timed', P: 4, U: 12, v: .16, avg: 224 },
  { id: 'tennis', vi: 'Tennis', en: 'Tennis', c: '#23539c', kind: 'sets', N: 2, v: .6, ind: 1 },
  { id: 'volleyball', vi: 'Bóng chuyền', en: 'Volleyball', c: '#a8432b', kind: 'sets', N: 3, to: 25, last: 15, by: 2, v: .8 },
  { id: 'badminton', vi: 'Cầu lông', en: 'Badminton', c: '#0f6f63', kind: 'sets', N: 2, to: 21, by: 2, v: .8, ind: 1 },
  { id: 'esports', vi: 'Esports', en: 'Esports', c: '#5b2d6e', kind: 'sets', N: 2, to: 20, by: 1, v: .5 },
  { id: 'hockey', vi: 'Khúc côn cầu', en: 'Hockey', c: '#1a6f8f', kind: 'timed', P: 3, U: 20, v: .22, avg: 6 },
  { id: 'baseball', vi: 'Bóng chày', en: 'Baseball', c: '#8c2f36', kind: 'timed', P: 9, U: 6, v: .16, avg: 8.6 },
  { id: 'amfootball', vi: 'Bóng bầu dục', en: 'Am. football', c: '#4c5a1e', kind: 'timed', P: 4, U: 15, v: .2, avg: 45 },
  { id: 'snooker', vi: 'Snooker', en: 'Snooker', c: '#14604a', kind: 'sets', N: 5, to: 62, by: 1, v: .4, ind: 1 },
  { id: 'tabletennis', vi: 'Bóng bàn', en: 'Table tennis', c: '#1f4e79', kind: 'sets', N: 3, to: 11, by: 2, v: .8, ind: 1 },
];
const SP = Object.fromEntries(SPORTS.map(s => [s.id, s]));

// flag: v/h = sọc dọc/ngang, sau | là hình phủ: * sao, o tròn, + thập
const CO = {
  vn: ['Việt Nam', 'Vietnam', 'h#da251d|*#ffdd00', 'vn'], en: ['Anh', 'England', 'h#ffffff|+#ce1124', 'en'], es: ['Tây Ban Nha', 'Spain', 'h#aa151b,#f1bf00,#f1bf00,#aa151b', 'es'],
  it: ['Ý', 'Italy', 'v#009246,#ffffff,#ce2b37', 'it'], de: ['Đức', 'Germany', 'h#1a1a1a,#dd0000,#ffce00', 'de'], fr: ['Pháp', 'France', 'v#0055a4,#ffffff,#ef4135', 'fr'],
  us: ['Mỹ', 'USA', 'h#b22234,#ffffff,#b22234,#ffffff,#b22234|k#3c3b6e', 'en'], eu: ['Châu Âu', 'Europe', 'h#003399|o#ffcc00', 'eu'], asia: ['Châu Á', 'Asia', 'h#0b6e8a|o#ffffff', 'eu'], int: ['Quốc tế', 'International', 'h#444444|o#ffffff', 'eu'],
  kr: ['Hàn Quốc', 'South Korea', 'h#ffffff|o#cd2e3a', 'kr'], jp: ['Nhật Bản', 'Japan', 'h#ffffff|o#bc002d', 'jp'], th: ['Thái Lan', 'Thailand', 'h#a51931,#ffffff,#2d2a4a,#2d2a4a,#ffffff,#a51931', 'th'],
  id: ['Indonesia', 'Indonesia', 'h#ce1126,#ffffff', 'id'], my: ['Malaysia', 'Malaysia', 'h#cc0001,#ffffff,#cc0001,#ffffff|k#010066', 'id'], ph: ['Philippines', 'Philippines', 'h#0038a8,#ce1126|k#ffffff', 'es'],
  sg: ['Singapore', 'Singapore', 'h#ed2939,#ffffff', 'id'], mm: ['Myanmar', 'Myanmar', 'h#fecb00,#34b233,#ea2839|*#ffffff', 'th'], kh: ['Campuchia', 'Cambodia', 'h#032ea1,#e00025,#e00025,#032ea1', 'th'],
  nl: ['Hà Lan', 'Netherlands', 'h#ae1c28,#ffffff,#21468b', 'de'], pt: ['Bồ Đào Nha', 'Portugal', 'v#006600,#ff0000,#ff0000', 'es'], br: ['Brazil', 'Brazil', 'h#009c3b|o#ffdf00', 'es'], ar: ['Argentina', 'Argentina', 'h#74acdf,#ffffff,#74acdf', 'es'],
  pl: ['Ba Lan', 'Poland', 'h#ffffff,#dc143c', 'de'], cn: ['Trung Quốc', 'China', 'h#de2910|*#ffde00', 'cn'], tr: ['Thổ Nhĩ Kỳ', 'Türkiye', 'h#e30a17|o#ffffff', 'de'], dk: ['Đan Mạch', 'Denmark', 'h#c60c30|+#ffffff', 'de'], ca: ['Canada', 'Canada', 'v#ff0000,#ffffff,#ffffff,#ff0000', 'en'], au: ['Úc', 'Australia', 'h#00247d|*#ffffff', 'en'],
};
const NM = {
  vn: [['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Vũ', 'Đặng', 'Bùi', 'Đỗ', 'Hồ', 'Phan'], ['Quang Huy', 'Minh Khoa', 'Đức Trí', 'Hoàng Nam', 'Gia Bảo', 'Thành Lộc', 'Tuấn Kiệt', 'Anh Dũng', 'Hữu Phước', 'Văn Sơn', 'Nhật Tân', 'Xuân Bách', 'Bá Thịnh', 'Khắc Việt']],
  en: [['Harrow', 'Whitby', 'Colley', 'Marsden', 'Thorne', 'Pemberton', 'Aldous', 'Kerrigan', 'Lockhart', 'Brindley', 'Stanton', 'Okoro', 'Baptiste', 'Fairley', 'Redmond', 'Hollis'], ['J.', 'T.', 'M.', 'C.', 'L.', 'R.', 'D.', 'K.', 'B.', 'A.']],
  es: [['Arrieta', 'Quiroga', 'Montalvo', 'Peralta', 'Zubiri', 'Cordero', 'Salcedo', 'Belmonte', 'Ibarra', 'Navarrete', 'Olmedo', 'Tejada', 'Rosales', 'Galindo'], ['A.', 'D.', 'J.', 'M.', 'P.', 'S.', 'I.', 'R.']],
  it: [['Bellandi', 'Corvino', 'Fabbri', 'Guidetti', 'Lombardo', 'Marchesi', 'Pavesi', 'Ruggero', 'Santoro', 'Tedesco', 'Vitale', 'Zanetto', 'Moretto', 'Galliano'], ['A.', 'F.', 'G.', 'L.', 'M.', 'N.', 'S.']],
  de: [['Adler', 'Brandt', 'Dietz', 'Eberhard', 'Falk', 'Hartwig', 'Kessler', 'Lindner', 'Neuhaus', 'Reuter', 'Steiner', 'Vogt', 'Winkler', 'Albers'], ['F.', 'J.', 'K.', 'L.', 'M.', 'N.', 'T.']],
  fr: [['Aubert', 'Bonnet', 'Chevalier', 'Delorme', 'Fontaine', 'Garnier', 'Lacroix', 'Moreau', 'Perrin', 'Rousselet', 'Diarra', 'Traoré', 'Vasseur', 'Mercier'], ['A.', 'B.', 'H.', 'J.', 'L.', 'M.', 'Y.']],
  kr: [['Kim', 'Lee', 'Park', 'Choi', 'Jung', 'Kang', 'Yoon', 'Han'], ['Ji-hoon', 'Min-jae', 'Seo-jun', 'Do-yun', 'Tae-oh', 'Hyun-woo', 'Jun-seo', 'Si-woo', 'Woo-bin']],
  jp: [['Tanabe', 'Mori', 'Kitagawa', 'Sakai', 'Ogawa', 'Hayashi', 'Nishida', 'Uehara', 'Fukuda'], ['Ren', 'Haruto', 'Sota', 'Yuma', 'Kaito', 'Riku', 'Takumi']],
  th: [['Srisuk', 'Chaiyot', 'Wongsa', 'Phromma', 'Saetang', 'Kaewta', 'Boonmee', 'Thongdee'], ['Anan', 'Kitti', 'Narong', 'Pichai', 'Somsak', 'Thana', 'Wit']],
  id: [['Santoso', 'Pratama', 'Wijaya', 'Hidayat', 'Saputra', 'Rahman', 'Nugroho', 'Firdaus'], ['Adi', 'Bima', 'Dimas', 'Fajar', 'Iqbal', 'Rizal', 'Yusuf']],
  cn: [['Wang', 'Li', 'Zhang', 'Liu', 'Chen', 'Zhao', 'Sun'], ['Haoran', 'Zihan', 'Yichen', 'Junjie', 'Mingze', 'Ruoxi', 'Kexin']],
};
const CC = Object.keys(CO);
const nameOf = (r, co) => { let p = CO[co]?.[3] || 'en'; if (p === 'eu') p = pick(r, ['es', 'it', 'de', 'fr', 'en']); const [a, b] = NM[p]; const f = pick(r, a), g = pick(r, b); return p === 'vn' || p === 'kr' || p === 'cn' ? f + ' ' + g : g + ' ' + f };

// Giải: f=rr (vòng tròn), ko (loại trực tiếp), gk (bảng + loại). Đội: Tên|MÃ|màu1|màu2 xếp từ mạnh tới yếu
const LEAGUES = [
  { id: 'epl', sp: 'football', co: 'en', n: 'Premier League', f: 'rr', cur: 17, gap: 4, top: 1, z: { 4: 'ucl', 6: 'uel', '-3': 'rel' }, t: 'Arsenal|ARS|#db0007|#fff;Manchester City|MCI|#6cabdd|#fff;Liverpool|LIV|#c8102e|#00a398;Chelsea|CHE|#034694|#fff;Manchester United|MUN|#c70101|#fbe122;Tottenham|TOT|#ffffff|#132257;Newcastle|NEW|#241f20|#fff;Aston Villa|AVL|#670e36|#95bfe5;Brighton|BHA|#0057b8|#fff;Nottingham Forest|NFO|#dd0000|#fff;Crystal Palace|CRY|#1b458f|#c4122e;Bournemouth|BOU|#da291c|#111;Fulham|FUL|#ffffff|#111;Brentford|BRE|#e30613|#fff;Everton|EVE|#003399|#fff;West Ham|WHU|#7a263a|#1bb1e7;Wolves|WOL|#fdb913|#231f20;Leeds|LEE|#ffffff|#1d428a;Sunderland|SUN|#eb172b|#fff;Burnley|BUR|#6c1d45|#99d6ea' },
  { id: 'laliga', sp: 'football', co: 'es', n: 'La Liga', f: 'rr', cur: 16, gap: 4, top: 1, z: { 4: 'ucl', 6: 'uel', '-3': 'rel' }, t: 'Real Madrid|RMA|#ffffff|#febe10;Barcelona|BAR|#a50044|#004d98;Atlético Madrid|ATM|#cb3524|#fff;Athletic Club|ATH|#ee2523|#fff;Villarreal|VIL|#ffe667|#005187;Real Betis|BET|#00954c|#fff;Real Sociedad|RSO|#0067b1|#fff;Sevilla|SEV|#ffffff|#d81920;Valencia|VAL|#ffffff|#ee3524;Girona|GIR|#cd2534|#fff;Celta Vigo|CEL|#8ac3ee|#fff;Osasuna|OSA|#d91a21|#0a346f;Rayo Vallecano|RAY|#ffffff|#e53027;Mallorca|MLL|#e20613|#111;Getafe|GET|#005999|#fff;Espanyol|ESP|#007fc8|#fff;Alavés|ALA|#0761af|#fff;Levante|LEV|#b4053f|#005cab' },
  { id: 'seriea', sp: 'football', co: 'it', n: 'Serie A', f: 'rr', cur: 16, gap: 4, z: { 4: 'ucl', 6: 'uel', '-3': 'rel' }, t: 'Inter|INT|#0068a8|#111;Napoli|NAP|#12a0d7|#fff;Milan|MIL|#fb090b|#111;Juventus|JUV|#ffffff|#111;Roma|ROM|#8e1f2f|#f0bc42;Atalanta|ATA|#1e71b8|#111;Lazio|LAZ|#87d8f7|#fff;Bologna|BOL|#a21c26|#1a2f48;Fiorentina|FIO|#482e92|#fff;Como|COM|#1b4e9b|#fff;Torino|TOR|#8a1e03|#fff;Udinese|UDI|#ffffff|#111;Genoa|GEN|#ad122a|#002039;Cagliari|CAG|#b01028|#002350;Parma|PAR|#ffd200|#1b4094;Lecce|LEC|#ffed00|#db2b2f' },
  { id: 'bund', sp: 'football', co: 'de', n: 'Bundesliga', f: 'rr', cur: 15, gap: 4, z: { 4: 'ucl', 6: 'uel', '-2': 'rel' }, t: 'Bayern München|FCB|#dc052d|#fff;Dortmund|BVB|#fde100|#111;Leverkusen|B04|#e32221|#111;RB Leipzig|RBL|#ffffff|#dd0741;Stuttgart|VFB|#ffffff|#e32219;Frankfurt|SGE|#111111|#e1000f;Freiburg|SCF|#d9232a|#fff;Wolfsburg|WOB|#65b32e|#fff;Gladbach|BMG|#ffffff|#00873f;Bremen|SVW|#1d9053|#fff;Mainz|M05|#c3141e|#fff;Hoffenheim|TSG|#1961b5|#fff;Union Berlin|FCU|#eb1923|#ffd400;Augsburg|FCA|#ffffff|#ba3733;Köln|KOE|#ffffff|#ed1c24;Hamburg|HSV|#0a3f86|#fff' },
  { id: 'vl1', sp: 'football', co: 'vn', n: 'V.League 1', f: 'rr', cur: 13, gap: 4, top: 1, z: { 1: 'ucl', 2: 'uel', '-2': 'rel' }, t: 'Hà Nội FC|HNO|#5b2c86|#ffd400;Nam Định|TND|#ffd400|#1a4ba0;Công An Hà Nội|CAH|#c8102e|#ffd400;Thể Công Viettel|VTL|#d71920|#fff;Ninh Bình|NBI|#0a5cad|#fff;Hải Phòng|HPG|#d2122e|#fff;Bình Dương|BBD|#5b2a86|#fff;Thanh Hóa|THO|#ffd200|#0b57a4;Sông Lam Nghệ An|SNA|#ffd100|#d4152a;Hoàng Anh Gia Lai|HGL|#007a3d|#fff;Hồng Lĩnh Hà Tĩnh|HTI|#b3122b|#fff;Đà Nẵng|DNA|#f26b21|#fff;TP.HCM|HCM|#e2231a|#fff;PVF-CAND|PVF|#c21f30|#f6c500' },
  { id: 'ucl', sp: 'football', co: 'eu', n: 'UEFA Champions League', f: 'gk', top: 1, use: 'epl-ars,laliga-rma,bund-fcb,seriea-int,epl-mci,laliga-bar,seriea-nap,bund-bvb,epl-liv,laliga-atm,bund-b04,seriea-juv,epl-che,seriea-mil,laliga-ath,bund-rbl' },
  { id: 'asean', sp: 'football', co: 'asia', n: 'ASEAN Cup', f: 'gk', top: 1, nat: 'vn,th,id,my,sg,ph,mm,kh' },
  { id: 'nba', sp: 'basketball', co: 'us', n: 'NBA', f: 'rr', cur: 16, gap: 2, top: 1, z: { 6: 'po' }, t: 'Oklahoma City Thunder|OKC|#007ac1|#ef3b24;Denver Nuggets|DEN|#0e2240|#fec524;Boston Celtics|BOS|#007a33|#fff;New York Knicks|NYK|#006bb6|#f58426;Houston Rockets|HOU|#ce1141|#fff;Cleveland Cavaliers|CLE|#860038|#fdbb30;San Antonio Spurs|SAS|#c4ced4|#111;Los Angeles Lakers|LAL|#552583|#fdb927;Golden State Warriors|GSW|#1d428a|#ffc72c;Minnesota Timberwolves|MIN|#0c2340|#78be20;Philadelphia 76ers|PHI|#006bb6|#ed174c;Miami Heat|MIA|#98002e|#f9a01b;Phoenix Suns|PHX|#1d1160|#e56020;Dallas Mavericks|DAL|#00538c|#b8c4ca;Chicago Bulls|CHI|#ce1141|#111;Utah Jazz|UTA|#002b5c|#f9a01b' },
  { id: 'eul', sp: 'basketball', co: 'eu', n: 'EuroLeague', f: 'rr', cur: 11, gap: 3, z: { 4: 'po' }, t: 'Olympiacos|OLY|#d7141a|#fff;Real Madrid Baloncesto|RMB|#ffffff|#febe10;Panathinaikos|PAO|#007a3d|#fff;Fenerbahçe|FBB|#163962|#ffed00;Monaco|ASM|#e51b22|#fff;Barça Bàsquet|FCBB|#a50044|#004d98;Žalgiris|ZAL|#00704a|#fff;Partizan|PAR|#111111|#fff' },
  { id: 'vba', sp: 'basketball', co: 'vn', n: 'VBA', f: 'rr', cur: 6, gap: 2, z: { 4: 'po' }, t: 'Saigon Heat|SGH|#e2231a|#111;Hanoi Buffaloes|HNB|#f37021|#111;Nha Trang Dolphins|NTD|#00a0c6|#fff;Cantho Catfish|CTC|#0a4ea2|#ffd400;Danang Dragons|DND|#f7a600|#7a1f1f;Ho Chi Minh City Wings|HCW|#00a99d|#fff' },
  { id: 'atp', sp: 'tennis', co: 'au', n: 'ATP Brisbane', f: 'ko', size: 32, cur: 1, top: 1 }, { id: 'wta', sp: 'tennis', co: 'au', n: 'WTA Adelaide', f: 'ko', size: 16, cur: 0 }, { id: 'chl', sp: 'tennis', co: 'th', n: 'Challenger Nonthaburi', f: 'ko', size: 16, cur: 1 },
  { id: 'vnl', sp: 'volleyball', co: 'int', n: 'Nations League', f: 'rr', cur: 6, gap: 2, top: 1, z: { 4: 'po' }, nat: 'pl,it,br,jp,fr,us,ar,nl' },
  { id: 'vvl', sp: 'volleyball', co: 'vn', n: 'VĐQG Việt Nam', f: 'rr', cur: 5, gap: 2, z: { 4: 'po' }, t: 'Thể Công Tân Cảng|TCT|#d71920|#fff;Sanest Khánh Hòa|SKH|#0b6fb8|#fff;Biên Phòng|BPH|#1c7a3c|#fff;Ninh Bình LPBank|NBL|#ff8a00|#fff;Hà Nội|VHN|#5b2c86|#fff;TP.HCM|VHC|#e2231a|#ffd400' },
  { id: 'bwf', sp: 'badminton', co: 'my', n: 'Malaysia Open', f: 'ko', size: 32, cur: 1, top: 1 }, { id: 'vno', sp: 'badminton', co: 'vn', n: 'Vietnam Open', f: 'ko', size: 16, cur: 0 },
  { id: 'lol', sp: 'esports', co: 'kr', n: 'LOL · LCK Cup', f: 'rr', cur: 7, gap: 2, top: 1, z: { 4: 'po' }, t: 'T1|T1|#e2012d|#fff;Gen.G|GEN|#aa8a00|#111;Hanwha Life|HLE|#f37321|#fff;Dplus KIA|DK|#0ec7b5|#111;KT Rolster|KT|#ff0a07|#fff;Nongshim|NS|#de2027|#fff;DRX|DRX|#5a8dff|#111;BNK FearX|BFX|#ffc900|#111' },
  { id: 'cs2', sp: 'esports', co: 'int', n: 'CS2 · Winter Major', f: 'ko', size: 8, cur: 0, t: 'Vitality|VIT|#fae100|#111;Spirit|SPI|#3c3c46|#fff;MOUZ|MOU|#e4002b|#fff;Natus Vincere|NAV|#ffe600|#111;FaZe|FAZ|#e43d30|#fff;G2|G2|#111111|#fff;Falcons|FLC|#0aa06e|#fff;Astralis|AST|#f0002d|#fff' },
  { id: 'dota', sp: 'esports', co: 'int', n: 'DOTA2 · Dream Series', f: 'rr', cur: 4, gap: 2, z: { 2: 'po' }, t: 'Team Liquid|TL|#0a2240|#fff;Tundra|TUN|#222222|#fff;Team Falcons|TFA|#0aa06e|#fff;BetBoom|BB|#e0182d|#fff;PARIVISION|PV|#5e5ce6|#fff;Xtreme|XG|#c8102e|#fff' },
  { id: 'nhl', sp: 'hockey', co: 'us', n: 'NHL', f: 'rr', cur: 12, gap: 2, top: 1, z: { 4: 'po' }, t: 'Colorado Avalanche|COL|#6f263d|#236192;Florida Panthers|FLA|#c8102e|#b9975b;Dallas Stars|DLS|#006847|#fff;Carolina Hurricanes|CAR|#cc0000|#111;Edmonton Oilers|EDM|#041e42|#ff4c00;Vegas Golden Knights|VGK|#b4975a|#333f42;Toronto Maple Leafs|TML|#00205b|#fff;New York Rangers|NYR|#0038a8|#ce1126;Boston Bruins|BBR|#fcb514|#111;Chicago Blackhawks|CBH|#cf0a2c|#111' },
  { id: 'mlb', sp: 'baseball', co: 'us', n: 'MLB', f: 'rr', cur: 12, gap: 2, top: 1, z: { 4: 'po' }, t: 'Los Angeles Dodgers|LAD|#005a9c|#fff;New York Yankees|NYY|#0c2340|#fff;Philadelphia Phillies|PHP|#e81828|#fff;Houston Astros|HAS|#eb6e1f|#002d62;Atlanta Braves|ATB|#ce1141|#13274f;San Diego Padres|SDP|#2f241d|#ffc425;Seattle Mariners|SEA|#0c2c56|#005c5c;Toronto Blue Jays|TBJ|#134a8e|#fff;Boston Red Sox|BRS|#bd3039|#fff;Chicago Cubs|CUB|#0e3386|#cc3433' },
  { id: 'kbo', sp: 'baseball', co: 'kr', n: 'KBO', f: 'rr', cur: 6, gap: 2, z: { 4: 'po' }, t: 'LG Twins|LGT|#c30452|#111;KIA Tigers|KIA|#ea0029|#111;Samsung Lions|SSL|#074ca1|#fff;Doosan Bears|DOO|#131230|#fff;SSG Landers|SSG|#ce0e2d|#fff;Lotte Giants|LOT|#041e42|#d00f31' },
  { id: 'nfl', sp: 'amfootball', co: 'us', n: 'NFL', f: 'rr', cur: 11, gap: 3, top: 1, z: { 4: 'po' }, t: 'Kansas City Chiefs|KC|#e31837|#ffb81c;Philadelphia Eagles|PHE|#004c54|#a5acaf;Buffalo Bills|BUF|#00338d|#c60c30;Detroit Lions|DET|#0076b6|#b0b7bc;Baltimore Ravens|BAL|#241773|#9e7c0c;San Francisco 49ers|SF|#aa0000|#b3995d;Green Bay Packers|GB|#203731|#ffb612;Dallas Cowboys|DLC|#041e42|#869397;Seattle Seahawks|SSH|#002244|#69be28;Chicago Bears|CHB|#0b162a|#c83803' },
  { id: 'wgp', sp: 'snooker', co: 'en', n: 'World Grand Prix', f: 'ko', size: 32, cur: 1, top: 1 },
  { id: 'wtt', sp: 'tabletennis', co: 'cn', n: 'WTT Champions', f: 'ko', size: 16, cur: 0, top: 1 }, { id: 'ttc', sp: 'tabletennis', co: 'de', n: 'TT Star Series', f: 'ko', size: 16, cur: 1 },
];
const LG = {}, T = {};
const PCOL = [['#c8102e', '#fff'], ['#0a4ea2', '#fff'], ['#f2a900', '#111'], ['#0f7a5a', '#fff'], ['#5b2c86', '#fff'], ['#1a1a1a', '#fff'], ['#e8590c', '#fff'], ['#0e7490', '#fff']];
for (const l of LEAGUES) {
  LG[l.id] = l; l.teams = [];
  const add = (code, o) => { const id = l.id + '-' + code.toLowerCase(); T[id] = { id, code, lg: l.id, sp: l.sp, ...o }; l.teams.push(id) };
  if (l.t) l.t.split(';').forEach((x, i, a) => { const [n, c, c1, c2] = x.split('|'); add(c, { n, c1, c2, co: l.co, s: 1 - i / a.length }) });
  else if (l.use) l.teams = l.use.split(',');
  else if (l.nat) l.nat.split(',').forEach((c, i, a) => { const [, , f] = CO[c]; const k = f.match(/#\w{6}/g); add(c, { nat: 1, co: c, c1: k[0], c2: k[1] || '#fff', s: 1 - i / a.length }) });
  else { // cá nhân
    const seen = new Set(), pool = ['us', 'es', 'it', 'fr', 'de', 'au', 'jp', 'kr', 'cn', 'dk', 'th', 'id', 'vn', 'en', 'ar', 'my', 'nl', 'pl'];
    for (let i = 0; i < l.size; i++) { const r = rng(l.id + 'pl' + i); let co = l.id === 'vno' && i % 4 === 0 ? 'vn' : pick(r, pool), n; do n = nameOf(r, co); while (seen.has(n)); seen.add(n); const [c1, c2] = PCOL[i % 8]; add('P' + i, { n, ind: 1, co, c1, c2, s: 1 - i / l.size, seed: i + 1 }) }
  }
}
const SPORT_LG = id => LEAGUES.filter(l => l.sp === id);
const ZONES = { ucl: ['Champions League', 'Champions League', '#1f6fd6'], uel: ['Europa League', 'Europa League', '#e07b00'], rel: ['Xuống hạng', 'Relegation', '#d0241b'], po: ['Vào play-off', 'Play-offs', '#1f8a4c'] };
LG.vl1.zn = { ucl: ['AFC Champions League', 'AFC Champions League'], uel: ['ASEAN Club Championship', 'ASEAN Club Championship'] };
const BOOKS = ['Alpha Odds', 'Kèo Sao', 'OddsLab', 'PlayPrime', 'Goalline', 'Nova Price'];
