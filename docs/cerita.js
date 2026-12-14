// ===== 40 karakter baru, 60 kelompok, mode tanpa akhir, efek =====
NAMA.push('Sekar','Teguh','Utari','Wira','Yudha');
ASAL.push('perawat kebun bunga malam','kuli pelabuhan yang tak pernah mengeluh','dalang muda dengan wayang yang bisa berbisik','pemburu yang memilih melindungi buruannya','prajurit muda yang dulu takut gelap');
ACC.push([[3,4,10,1,'#3c6']], [[2,1,3,3,'#f8c'],[3,2,1,1,'#ff5']], [[4,10,8,3,'#2a2a55']], [[1,7,3,4,'#678'],[12,7,3,4,'#678']], [[5,0,6,2,'#f33'],[7,2,2,1,'#fc0']]);
TOWERS.forEach((t, c) => { for (let k = 0; k < 5; k++) HEROES.push({ id: 120 + c * 5 + k, c, v: 15 + k, name: NAMA[15 + k] + ' ' + t[0], r: k }); });

// 60 kelompok: 2 Biasa, 1 Langka, 1 Epik, 1 Legendaris/Mitos
const AWAL = ['Laskar','Pasukan','Serikat','Klan','Ordo','Sahabat','Penjaga','Kawanan','Perguruan','Armada','Barisan','Pelindung'];
const UJUNG = ['Fajar','Rembulan','Naga','Samudra','Bara'];
const POOL = [0, 1, 2, 3].map(r => HEROES.filter(h => r < 3 ? h.r === r : h.r >= 3).map(h => h.id));
const next = [0, 0, 0, 0], take = r => POOL[r][next[r]++ % POOL[r].length];
const GROUPS = Array.from({ length: 60 }, (_, i) => ({ id: i, name: AWAL[i % 12] + ' ' + UJUNG[i % 5], members: [take(0), take(0), take(1), take(2), take(3)] }));
S.claim ||= []; S.best ||= 0;
const inTeam = k => k.members.filter(id => S.team.includes(id)).length;
function teamBonus(id) { return Math.max(0, ...GROUPS.filter(k => k.members.includes(id)).map(k => k.event ? (inTeam(k) >= 3 ? .25 : 0) : (inTeam(k) === k.members.length ? .2 : 0))); }
const basePower = power;
power = id => basePower(id) * (1 + teamBonus(id));
const chance = id => (RARITY[HEROES[id].r][2] / HEROES.filter(h => h.r === HEROES[id].r).length).toFixed(2) + '%';
const gpic = id => `<span title="${HEROES[id].name}" style="display:inline-block;border:2px solid ${RARITY[HEROES[id].r][1]};border-radius:6px;margin:1px;${S.own[id] ? '' : 'filter:brightness(.25)'}">${pic(id, 36)}</span>`;

function groups(p = 0) {
  const list = GROUPS.slice(p * 10, p * 10 + 10);
  show(`<h3>Cerita Kelompok (${GROUPS.length})</h3><small>3 anggota dalam tim: +15% damage · 5 anggota: +30%. Gelap = belum punya.</small>` +
    list.map(k => `<div class="p" style="position:static;margin:5px 0"><b>${k.name}</b> · punya ${k.members.filter(i => S.own[i]).length}/5 · di tim ${inTeam(k)}/5<div>${k.members.map(gpic).join('')}</div>${btn('📖 Kisah', `groupStory(${k.id})`)} ${btn('Pakai tim', `useGroup(${k.id})`)}</div>`).join('') +
    `<div class="row">${p > 0 ? btn('◀', `groups(${p - 1})`) : ''} Halaman ${p + 1}/6 ${p < 5 ? btn('▶', `groups(${p + 1})`) : ''}</div>` + btn('Tutup', 'tutup()'));
  modal.scrollTop = 0;
}
const MASALAH = ['jembatan menuju desa diruntuhkan pasukan bayangan','lonceng benteng berhenti berbunyi','seluruh sumur kota membeku dalam semalam','peta warisan leluhur dicuri','langit tak kunjung terang selama tujuh hari','gerbang timur retak menjelang serbuan'];
const JALAN = ['bergantian berjaga sampai fajar','menyusun jebakan dari barang seadanya','menempuh gua yang tak seorang pun berani masuki','mengakui ketakutan masing-masing di dekat api unggun','mengorbankan bekal terakhir untuk warga'];
function groupStory(n) {
  const k = GROUPS[n], [a, b, c, d, e] = k.members.map(i => HEROES[i].name);
  const full = k.members.every(i => S.own[i]);
  show(`<h3>${k.name}</h3><div>${k.members.map(gpic).join('')}</div>
  <b>Kisah: Janji ${k.name}</b>
  <p>Saat ${MASALAH[n % 6]}, ${a} dan ${b} datang paling dulu. Banyak yang menertawakan mereka karena dianggap biasa.</p>
  <p>${c} mengajak mereka ${JALAN[n % 5]}. ${d} semula ragu, sampai melihat ${a} tetap berdiri saat yang lain mundur.</p>
  <p>Ketika ${e} tumbang kelelahan, justru ${b} yang menahan barisan. Sejak malam itu, ${k.name} berjanji: tak ada anggota yang dianggap kecil.</p>
  ${k.members.map(i => `<div style="color:${RARITY[HEROES[i].r][1]}">${HEROES[i].name} · ${RARITY[HEROES[i].r][0]} · peluang spin ${chance(i)} · ${powerOf(i).name} ${S.own[i] ? '✔' : ''}</div>`).join('')}
  <div class="row">${full && !S.claim.includes(n) ? btn('Klaim 30◆', `claim(${n})`, 'go') : ''}${btn('Kembali', `groups(${Math.floor(n / 10)})`)}${btn('Tutup', 'tutup()')}</div>`);
  modal.scrollTop = 0;
}
function claim(n) { if (!S.claim.includes(n)) { S.claim.push(n); S.gem += 30; save(); home(); groupStory(n); beep(900, .4); } }
function useGroup(n) {
  const own = GROUPS[n].members.filter(i => S.own[i]);
  if (!own.length) return;
  S.team = [...own, ...S.team.filter(i => !own.includes(i))].slice(0, 8); save(); groups(Math.floor(n / 10));
}

// mode tanpa akhir
function endless() { start(Math.max(1, S.max)); G.waves = 999; G.endless = true; toast('Tanpa akhir! Rekor: gelombang ' + S.best); }
const baseWave = wave;
wave = function () {
  const before = G?.wave; baseWave();
  if (G?.endless && G.wave > before && G.wave > S.best) { S.best = G.wave; if (G.wave % 5 === 0) S.gem += 5; save(); }
};

// efek: pecahan, guncangan, partikel cuaca
let bits = [], shake = 0, lastT = 0;
const baseHurt = hurt;
hurt = function (f, n) {
  const alive = f.hp > 0; baseHurt(f, n);
  if (!alive || f.hp > 0) return;
  for (let i = 0; i < (f.type === 8 ? 40 : 8) && bits.length < 200; i++) bits.push({ x: f.x, y: f.y, dx: Math.random() * 120 - 60, dy: -Math.random() * 90, c: ENEMIES[f.type][2], l: .6 });
  if (f.type === 8) shake = .5;
};
const baseDraw = draw;
draw = function (now) {
  const dt = Math.min(.05, (now - lastT) / 1000); lastT = now;
  shake = Math.max(0, shake - dt);
  cv.style.transform = shake ? `translate(${Math.random() * 6 - 3}px,${Math.random() * 6 - 3}px)` : '';
  baseDraw(now);
  const th = G ? THEMES.indexOf(G.theme) : 0;
  g.fillStyle = ['#ffd1e8', '#e8c878', '#ffffff', '#9fe8ff', '#ff8a30'][th];
  for (let i = 0; i < 30; i++) g.fillRect((i * 97 + now / (25 + i % 5 * 8)) % 640, ((i * 53 + (th === 4 ? -now / 30 : now / 40)) % 360 + 360) % 360, 3, 3);
  for (const b of bits) { b.x += b.dx * dt; b.y += b.dy * dt; b.dy += 220 * dt; b.l -= dt; g.fillStyle = b.c; g.fillRect(b.x, b.y, 4, 4); }
  bits = bits.filter(b => b.l > 0);
};
const prevHome = home;
home = function () {
  bits = []; prevHome();
  const col = ui.lastElementChild;
  col.insertAdjacentHTML('afterbegin', btn('📚 CERITA', 'groups()', 'go') + btn('∞ TANPA AKHIR', 'endless()'));
};
home();
