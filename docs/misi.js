// ===== 500 misi, pity spin, aura rarity, pemutar musik =====
for (const k of ['spins', 'wins', 'built', 'ups', 'skills', 'pity']) S[k] ||= 0;
S.got ||= []; S.lagu ??= 0; S.vol ??= .5;
const METRIK = [
  ['Kalahkan musuh', () => S.kills, i => i * 100], ['Menang level', () => S.wins, i => i * 3],
  ['Kumpulkan bintang', stars, i => i * 6], ['Buka level', () => S.max, i => i * 2],
  ['Spin karakter', () => S.spins, i => i * 5], ['Miliki karakter', () => Object.keys(S.own).length, i => Math.ceil(i * 3.2)],
  ['Temukan event', () => S.ev.length, i => Math.ceil(i * 1.8)], ['Pasang menara', () => S.built, i => i * 20],
  ['Upgrade menara', () => S.ups, i => i * 10], ['Pakai skill', () => S.skills, i => i * 5]];
const MISI = METRIK.flatMap(([nama, nilai, target], m) => Array.from({ length: 50 }, (_, i) => ({ id: m * 50 + i, m, nama, nilai, target: target(i + 1), hadiah: 2 + Math.floor(i / 10) })));
const selesai = q => !S.got.includes(q.id) && q.nilai() >= q.target;
function misi(m = 0) {
  show(`<h3>Misi ${S.got.length}/${MISI.length}</h3><div class="row">${METRIK.map((x, i) => btn(x[0], `misi(${i})`, i === m ? 'on' : '')).join('')}</div>` +
    btn(`Ambil semua (${MISI.filter(selesai).length})`, `ambil(${m})`, 'go') +
    MISI.filter(q => q.m === m).map(q => `<div class="row">${S.got.includes(q.id) ? '✔' : '•'} ${q.nama} ${Math.min(q.nilai(), q.target)}/${q.target} · ${q.hadiah}◆</div>`).join('') + btn('Tutup', 'tutup()'));
}
function ambil(m) { for (const q of MISI.filter(selesai)) { S.got.push(q.id); S.gem += q.hadiah; } save(); home(); misi(m); beep(900, .3); }

// pity: dijamin Legendaris atau Mitos paling lambat di spin ke-30
const baseRoll = roll;
roll = function () {
  S.spins++; S.pity++;
  let res = baseRoll();
  if (res.h.r < 3 && S.pity >= 30) {
    if (!--S.own[res.h.id]) { delete S.own[res.h.id]; S.team = S.team.filter(i => i !== res.h.id); }
    const pool = HEROES.filter(h => h.r === 3 || h.r === 4), h = pool[Math.floor(Math.random() * pool.length)];
    const baru = !S.own[h.id]; S.own[h.id] = (S.own[h.id] || 0) + 1;
    if (baru && S.team.length < 8) S.team.push(h.id);
    res = { h, baru };
  }
  if (res.h.r >= 3) { S.pity = 0; toast(RARITY[res.h.r][0] + ': ' + res.h.name + '!'); beep(1200, .6); }
  return res;
};
const baseEnd = end; end = function (w) { if (w) S.wins++; baseEnd(w); };
const baseUp = upgrade; upgrade = function () { const lv = sel.lv; baseUp(); if (sel.lv > lv) S.ups++; };
const baseSkill = skill; skill = function (i) { const c = G.cd[i]; baseSkill(i); if (!c && G.cd[i]) S.skills++; };
const baseUpd = update; update = function (dt) { baseUpd(dt); if (G) for (const t of G.towers) if (!t.hitung) { t.hitung = true; S.built++; } };

// aura sesuai kelangkaan
const baseDr = draw;
draw = function (now) {
  baseDr(now);
  if (!G) return;
  for (const t of G.towers) {
    const r = HEROES[t.h].r; if (!r) continue;
    g.fillStyle = RARITY[r][1];
    for (let i = 0; i < r * 2; i++) { const a = now / 500 + i * 6.283 / (r * 2); g.fillRect(t.x + Math.cos(a) * 19 - 1, t.y - 4 + Math.sin(a) * 19 - 1, 3, 3); }
  }
};

// musik (jalankan buat_musik.py dulu)
const player = new Audio(); player.loop = true;
let lagu = -1;
function putar(n) { lagu = n; player.src = `music/lagu${String(n + 1).padStart(2, '0')}.wav`; player.volume = S.vol; if (S.sound) player.play().catch(() => { lagu = -1; }); }
addEventListener('pointerdown', () => { if (lagu < 0) putar(S.lagu); else if (S.sound && player.paused) player.play().catch(() => {}); else if (!S.sound) player.pause(); });
function jukebox() {
  show(`<h3>Musik</h3><div class="row">${Array.from({ length: 32 }, (_, i) => btn('Lagu ' + (i + 1), `S.lagu=${i};save();putar(${i});jukebox()`, i === S.lagu ? 'on' : '')).join('')}</div>
  <div class="row">${btn('Volume −', 'vol(-.1)')} ${Math.round(S.vol * 100)}% ${btn('Volume +', 'vol(.1)')} ${btn('Berhenti', 'player.pause()')}</div>` + btn('Tutup', 'tutup()'));
}
function vol(d) { S.vol = Math.max(0, Math.min(1, S.vol + d)); player.volume = S.vol; save(); jukebox(); }

const homeLama = home;
home = function () {
  homeLama();
  ui.insertAdjacentHTML('beforeend', `<div class="row" style="position:absolute;left:0;right:0;bottom:8px;pointer-events:none">${btn('🎯 MISI', 'misi()')}${btn('🎵 MUSIK', 'jukebox()')}</div>`);
};
home();
