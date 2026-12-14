// ===== sprite detail, UI ringkas, 120 riset, alat bantu tempur =====

// Scale2x + bayangan bergeser warna (bayangan ke ungu, terang ke kuning), cahaya dari kiri atas
function detail(src, S0 = 24) {
  const N = S0 * 2, at = (x, y) => x < 0 || y < 0 || x >= S0 || y >= S0 ? '' : src[y * S0 + x];
  const big = Array(N * N).fill('');
  for (let y = 0; y < S0; y++) for (let x = 0; x < S0; x++) {
    const p = at(x, y), a = at(x, y - 1), b = at(x + 1, y), c = at(x - 1, y), d = at(x, y + 1);
    big[2 * y * N + 2 * x] = c === a && c !== d && a !== b ? a : p;
    big[2 * y * N + 2 * x + 1] = a === b && a !== c && b !== d ? b : p;
    big[(2 * y + 1) * N + 2 * x] = d === c && d !== b && c !== a ? c : p;
    big[(2 * y + 1) * N + 2 * x + 1] = b === d && b !== a && d !== c ? d : p;
  }
  const rgb = k => k.split(',').map(Number), dark = k => k && rgb(k).reduce((s, v) => s + v, 0) < 90;
  const get = (x, y) => x < 0 || y < 0 || x >= N || y >= N ? '' : big[y * N + x];
  const mix = (k, t, f) => rgb(k).map((v, i) => Math.round(v + (t[i] - v) * f));
  return big.map((k, i) => {
    if (!k) return null;
    const x = i % N, y = i / N | 0;
    if (dark(k)) { // garis tepi berwarna; pupil mata (di samping putih) tetap gelap
      if ([get(x + 1, y), get(x - 1, y), get(x, y - 1), get(x, y + 1)].some(v => v && rgb(v).every(n => n > 235))) return rgb(k);
      const n = [get(x + 1, y), get(x, y + 1), get(x - 1, y), get(x, y - 1)].find(v => v && !dark(v));
      return n ? mix(n, [26, 14, 48], .68) : rgb(k);
    }
    if (rgb(k).every(v => v > 235)) return rgb(k);
    const edge = (dx, dy) => !get(x + dx, y + dy) || dark(get(x + dx, y + dy));
    if (edge(0, -2) || edge(-2, 0)) return mix(k, [255, 240, 170], .38);
    if (edge(0, 2) || edge(2, 0) || edge(3, 0)) return mix(k, [50, 24, 100], .4);
    return rgb(k);
  });
}
const detailCache = {};
heroImg = id => {
  if (detailCache[id]) return detailCache[id];
  const d = makeArt(id).getContext('2d').getImageData(0, 0, 24, 24).data;
  const src = Array.from({ length: 576 }, (_, i) => d[i * 4 + 3] ? `${+d[i * 4]},${+d[i * 4 + 1]},${+d[i * 4 + 2]}` : '');
  const c = document.createElement('canvas'); c.width = c.height = 48; const x = c.getContext('2d');
  detail(src).forEach((v, i) => { if (v) { x.fillStyle = `rgb(${v})`; x.fillRect(i % 48, i / 48 | 0, 1, 1); } });
  return detailCache[id] = c;
};

// ----- 120 riset: 8 jenis x 3 sifat x 5 tingkat -----
S.riset ||= {};
const DASAR = TOWERS.map(t => [t[2], t[3], t[4]]);
const SIFAT = [['Damage', 1, .06], ['Jarak', 0, .03], ['Kecepatan', 2, -.04]];
function pakaiRiset() {
  TOWERS.forEach((t, c) => SIFAT.forEach(([, k, step], s) => { t[[2, 3, 4][k]] = DASAR[c][k] * (1 + step * (S.riset[c + '-' + s] || 0)); }));
}
pakaiRiset();
const sub = () => btn('Kembali', 'menuOpsi()') + btn('Tutup', 'tutup()');
function riset(c = 0) {
  show(`<h3>Riset ${Object.values(S.riset).reduce((a, b) => a + b, 0)}/120 · ${S.gem}◆</h3><div class="row">${TOWERS.map((t, i) => btn(t[0], `riset(${i})`, i === c ? 'on' : '')).join('')}</div>` +
    SIFAT.map(([n, , step], s) => { const lv = S.riset[c + '-' + s] || 0, biaya = (lv + 1) * 5; return `<div class="row">${n} ${'■'.repeat(lv)}${'□'.repeat(5 - lv)} (${step > 0 ? '+' : ''}${Math.round(step * lv * 100)}%) <button ${lv >= 5 || S.gem < biaya ? 'disabled' : ''} onclick="beliRiset(${c},${s})">${lv >= 5 ? 'MAKS' : biaya + '◆'}</button></div>`; }).join('') + sub());
}
function beliRiset(c, s) {
  const k = c + '-' + s, lv = S.riset[k] || 0;
  if (lv >= 5 || S.gem < (lv + 1) * 5) return;
  S.gem -= (lv + 1) * 5; S.riset[k] = lv + 1; pakaiRiset(); save(); home(); riset(c);
}

// ----- menu -----
const kotak = (judul, isi) => show(`<h3>${judul}</h3><div class="grid">${isi.map(([t, f]) => btn(t, f)).join('')}</div>` + btn('Tutup', 'tutup()'));
const menuKoleksi = () => kotak('Koleksi', [['📖 Karakter', 'stories()'], ['📚 Cerita', 'groups()'], ['✨ Lopoki', 'eventBook()'], ['👾 Musuh', 'bestiary()'], ['🏆 Prestasi', 'achievements()'], ['🎯 Misi', 'misi()']]);
const menuOpsi = () => kotak('Menu', [['🛒 Toko', 'shop()'], ['🔬 Riset', 'riset()'], ['🎁 Hadiah Harian', 'daily()'], ['🔑 Kode Redeem', 'redeem()'], ['🎵 Musik', 'jukebox()'], ['∞ Tanpa Akhir', 'endless()'], ['⚙ Pengaturan', 'options()'], ['❔ Cara Main', 'help()'], [isHP() ? '📱 Mode HP' : '🖥 Mode PC', 'gantiMode();menuOpsi()']]);
home = function () {
  G = null; modal.style.display = 'none'; bits = []; document.body.className = isHP() ? 'hp' : 'pc';
  ui.innerHTML = `<div class="p chip" style="left:6px;top:6px" onclick="profile()">${face(S.face, 24)}<span><b id="pname"></b><br>Lv ${rank()} · ${S.gem}◆</span></div>
  <div style="position:absolute;right:6px;top:6px">${btn('☰ Menu', 'menuOpsi()')}</div>
  <h1 style="position:absolute;width:100%;top:56px;text-align:center;font-size:32px;margin:0;color:#ffd45e;text-shadow:3px 3px #7a2038;pointer-events:none">BENTENG PIKSEL</h1>
  <div class="row" style="position:absolute;left:8px;bottom:8px;margin:0">${btn('🎲 Spin', 'spin()')}${btn('🛡 Tim', 'team()')}${btn('📚 Koleksi', 'menuKoleksi()')}</div>
  <div class="row" style="position:absolute;right:8px;bottom:8px;margin:0">${btn('Pilih Level', `levels(${Math.floor((S.max - 1) / 20)})`)}${btn('▶ PLAY', `start(${S.max})`, 'go')}</div>`;
  $('pname').textContent = S.name;
};

// ----- HUD tempur: kecil, hanya di baris atas dan bawah yang tidak bisa dibangun -----
let lipat = false, semuaJarak = false;
hud = function () {
  if (!G) return;
  const bawah = sel ? panel() : lipat ? '' : S.team.map((id, i) => `<button class="slot ${pickT === i ? 'on' : ''}" style="border-color:${RARITY[HEROES[id].r][1]}" title="${HEROES[id].name}" onclick="choose(${i})">${pic(id, 24)}<small>${Math.round(TOWERS[HEROES[id].c][1])}</small></button>`).join('');
  ui.innerHTML = `<div class="p mini" style="left:3px;top:3px" id="info"></div>
  <div class="bar" style="right:3px;top:3px"><button onclick="wave()" title="Gelombang berikutnya">▶▶</button>${[0, 1, 2].map(i => `<button id="sk${i}" onclick="skill(${i})"></button>`).join('')}<button onclick="jeda()">☰</button></div>
  <div class="bar" style="left:50%;transform:translateX(-50%);bottom:2px">${bawah}${sel ? '' : `<button onclick="lipat=!lipat;hud()" title="Sembunyikan">${lipat ? '▲' : '▼'}</button>`}</div>`;
};
function jeda() {
  G.pause = true;
  const next = G.wave < G.waves ? ENEMIES.filter(e => e[6] <= G.level && e[0] !== 'RAJA').map(e => e[0]).join(', ') : 'tidak ada';
  const mvp = [...G.towers].sort((a, b) => (b.total || 0) - (a.total || 0))[0];
  show(`<h3>Jeda</h3><div class="grid">${btn('▶ Lanjut', 'lanjut()', 'go')}${btn('Kecepatan ' + G.speed + 'x', 'G.speed=G.speed%3+1;jeda()')}${btn('Upgrade otomatis: ' + (S.autoUp ? 'ON' : 'OFF'), 'S.autoUp=!S.autoUp;save();jeda()')}${btn('Gelombang otomatis: ' + (S.auto ? 'ON' : 'OFF'), 'S.auto=!S.auto;save();jeda()')}${btn('Tampilkan jarak: ' + (semuaJarak ? 'ON' : 'OFF'), 'semuaJarak=!semuaJarak;jeda()')}${btn('↻ Ulang', `start(${G.level})`)}${btn('🏠 Beranda', 'home()')}</div>
  <p>Musuh di level ini: ${next}</p><p>${mvp ? 'Menara terbaik: ' + HEROES[mvp.h].name + ' (' + Math.round(mvp.total || 0) + ' damage)' : 'Belum ada menara.'}</p>`);
}
function lanjut() { tutup(); hud(); }
quit = jeda;
const fireLama = fire;
fire = function (t, f) { const before = G.foes.reduce((s, o) => s + Math.max(0, o.hp), 0); fireLama(t, f); t.total = (t.total || 0) + before - G.foes.reduce((s, o) => s + Math.max(0, o.hp), 0); };
const updLama = update;
update = function (dt) {
  updLama(dt);
  if (!G || G.over || G.pause || !S.autoUp) return;
  const t = G.towers.filter(t => t.lv < 3).sort((a, b) => cost(a) - cost(b))[0];
  if (t && G.gold >= cost(t) + 100) { G.gold -= cost(t); t.spent += cost(t); t.lv++; }
};
const drawLama = draw;
draw = function (now) {
  drawLama(now);
  if (G && semuaJarak) { g.strokeStyle = '#fff6'; g.lineWidth = 1; for (const t of G.towers) { g.beginPath(); g.arc(t.x, t.y, TOWERS[t.type][2] + t.lv * 8, 0, 7); g.stroke(); } }
};
addEventListener('keydown', e => {
  if (e.code === 'Escape') { if (modal.style.display === 'block') { tutup(); hud(); } else if (G) jeda(); }
  if (G && sel && e.code === 'KeyU') upgrade();
  if (G && sel && e.code === 'KeyX') sell();
});
cv.addEventListener('contextmenu', e => { e.preventDefault(); pickT = sel = null; hud(); });
document.head.insertAdjacentHTML('beforeend', `<style>
button,.hp button{font-size:10px;padding:2px 6px;min-height:22px;border-width:1px;border-bottom-width:3px}
button.go{font-size:13px;padding:4px 14px}
.chip{display:flex;gap:5px;font-size:10px;cursor:pointer;padding:3px 6px}
.mini{font-size:10px;padding:3px 6px;pointer-events:none}
.bar{position:absolute;display:flex;gap:2px;white-space:nowrap}
.bar .slot{width:34px;height:34px;padding:0;position:relative}
.slot small{position:absolute;right:1px;bottom:0;font-size:8px;text-shadow:0 0 3px #000}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:10px 30px}
.grid button{padding:8px;font-size:11px}
.hp .bar button{min-width:30px;min-height:28px}
</style>`);
home();
