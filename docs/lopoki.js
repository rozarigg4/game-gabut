// ===== LOPOKI: kekuatan, sinergi, kisah, event, bos =====
// 10 efek, masing-masing 4 kekuatan (makin kanan makin kuat)
const FX = [
  ['membakar musuh', '#ff6a2a', ['Api','Lava','Matahari','Api Naga']],
  ['bisa membuat musuh pusing', '#d9a066', ['Pukulan','Tendangan','Tinju Batu','Hantaman Raksasa']],
  ['menembus barisan musuh', '#ff3df0', ['Laser','Sinar','Plasma','Sinar Kosmik']],
  ['memperlambat musuh', '#8fe8ff', ['Beku','Salju','Kristal','Nol Mutlak']],
  ['meledak ke sekitar', '#ffb020', ['Bom','Meteor','Ledakan','Supernova']],
  ['menyambar musuh lain', '#ffe94a', ['Listrik','Petir','Guntur','Badai']],
  ['kadang memberi serangan ganda', '#ffffff', ['Panah Tajam','Pedang','Tombak','Kapak Dewa']],
  ['kadang menghasilkan koin', '#ffd45e', ['Keberuntungan','Koin','Harta','Sentuhan Emas']],
  ['menghabisi musuh sekarat', '#a060ff', ['Bayangan','Kegelapan','Hampa','Pencabut']],
  ['menggores sebagian nyawa maksimum', '#5ff0a0', ['Angin','Air','Tanah','Alam']]];
const POWERS = [0, 1, 2, 3].flatMap(k => FX.map(([desc, color, names], e) => ({ name: names[k], e, k: .8 + k * .2, desc, color })));
const powerOf = id => POWERS[id % 40];
// bonus yang diberikan ke tetangga: karakter biasa adalah pendukung terbaik
const SUPPORT = [.2, .15, .1, .07, .05];
const near = (a, b) => a !== b && Math.hypot(a.x - b.x, a.y - b.y) <= 100;
const support = t => Math.min(.6, G.towers.filter(o => near(t, o) && o.type !== t.type).reduce((s, o) => s + SUPPORT[HEROES[o.h].r], 0));

const baseFire = fire;
fire = function (t, f) {
  baseFire(t, f);
  const p = powerOf(t.h), dmg = TOWERS[t.type][3] * (1 + (t.lv - 1) * .7) * power(t.h);
  hurt(f, dmg * (support(t) + (t.boost || 0)));
  G.shots.push({ x: t.x, y: t.y, tx: f.x, ty: f.y, c: p.color, life: .12 });
  const others = r => G.foes.filter(o => o !== f && o.hp > 0 && Math.hypot(o.x - f.x, o.y - f.y) < r);
  const luck = c => Math.random() < c * p.k;
  if (p.e === 0) { f.poison = 2; f.pdmg = dmg * .3 * p.k; }
  if (p.e === 1 && luck(.12)) f.stun = .5;
  if (p.e === 2) others(60).slice(0, 2).forEach(o => hurt(o, dmg * .3 * p.k));
  if (p.e === 3) f.slow = Math.max(f.slow, p.k);
  if (p.e === 4) { others(40).forEach(o => hurt(o, dmg * .35 * p.k)); G.fx.push({ x: f.x, y: f.y, r: 25, life: .15 }); }
  if (p.e === 5) others(80).slice(0, 2).forEach(o => hurt(o, dmg * .25 * p.k));
  if (p.e === 6 && luck(.15)) hurt(f, dmg);
  if (p.e === 7 && luck(.08)) { G.gold += 3; text(t.x, t.y - 14, '+3', '#ffd45e'); }
  if (p.e === 8 && f.type !== 8 && f.hp < f.max * .15 * p.k) hurt(f, f.hp + 1);
  if (p.e === 9) hurt(f, Math.min(f.max * .012 * p.k, dmg * 2));
};

// ===== 90 event dari pasangan nama =====
const DEPAN = ['Badai','Nyanyian','Fajar','Sumpah','Rahasia','Pesta','Tarian','Amukan','Warisan'];
const BELAKANG = ['Api','Bulan','Naga','Hutan','Bintang','Sahabat','Benteng','Samudra','Langit','Leluhur'];
const PAIRS = NAMA.flatMap((_, i) => NAMA.map((_, j) => [i, j]).filter(([a, b]) => a < b));
const BONUS = ['meteor menghantam semua musuh', 'semua musuh membeku', 'hujan 120 koin', 'benteng pulih 3 nyawa'];
const EVENTS = Array.from({ length: 90 }, (_, n) => ({ n, pair: PAIRS[n * 11 % PAIRS.length], name: DEPAN[n % 9] + ' ' + BELAKANG[n % 10] }));
S.ev ||= [];
function checkEvents() {
  for (const a of G.towers) for (const b of G.towers) {
    if (!near(a, b)) continue;
    const va = HEROES[a.h].v, vb = HEROES[b.h].v;
    const e = EVENTS.find(e => e.pair[0] === va && e.pair[1] === vb);
    if (!e || G.done[e.n]) continue;
    G.done[e.n] = true; a.boost = b.boost = .25;
    const k = e.n % 4;
    if (k === 0) G.foes.forEach(f => hurt(f, 80 + G.level * 3));
    if (k === 1) G.foes.forEach(f => f.stun = 3);
    if (k === 2) G.gold += 120;
    if (k === 3) G.lives += 3;
    if (!S.ev.includes(e.n)) { S.ev.push(e.n); S.gem += 3; save(); }
    toast('EVENT ' + e.name + ': ' + BONUS[k]); beep(900, .5);
  }
}
function eventBook() {
  show(`<h3>Buku Lopoki · ${S.ev.length}/90 event</h3><small>Taruh dua karakter bernama ini berdekatan. Jenis menara bebas.<br>Tetangga beda jenis juga saling memberi bonus damage.</small>` +
    EVENTS.map(e => `<div class="row">${S.ev.includes(e.n) ? '✔' : '•'} <b>${e.name}</b>: ${NAMA[e.pair[0]]} + ${NAMA[e.pair[1]]} → ${BONUS[e.n % 4]}</div>`).join('') + btn('Tutup', 'tutup()'));
}

// ===== kisah: 1 bab per karakter =====
const ASAL = ['anak penjaga mercusuar yang hafal suara ombak','pandai besi muda dari lereng gunung','penjual bunga yang diam-diam berlatih tiap malam','tabib desa yang pernah gagal menolong sahabatnya','yatim piatu yang dibesarkan para penjaga gerbang','pengembara yang kehilangan peta pulangnya','juru masak istana yang bosan di dapur','penggembala yang berteman dengan seekor elang','murid paling berisik di perguruan tua','nelayan yang menemukan batu bercahaya','penulis surat yang tak pernah berani mengirimnya','pencuri roti yang akhirnya bertobat','penenun yang bisa membaca arah angin','pewaris takhta yang memilih hidup sederhana','penjaga terakhir dari kuil di atas awan'];
const TUGAS = ['belajar memanah dari ranting dan tali jemuran','menyimpan dinginnya musim salju di dalam kendi','merakit peledak dari barang bekas di gudang','meramu racun agar tak ada yang berani mendekati desanya','memanjat menara saat badai demi menangkap petir','melatih satu tembakan selama seribu pagi','menjaga nyala api yang tak boleh padam','mencatat setiap koin demi membangun ulang pasar'];
const AKHIR = ['Orang bilang ia biasa saja, tapi tanpa dia barisan pertahanan selalu rapuh.','Namanya mulai dibicarakan dari desa ke desa.','Para prajurit tenang setiap kali ia datang.','Lagu tentangnya dinyanyikan di setiap benteng.','Konon musuh berbalik arah hanya karena melihat bayangannya.'];
function story(id) {
  const h = HEROES[id], p = powerOf(id);
  show(`${pic(id, 64)}<h3>${h.name}</h3><p style="color:${RARITY[h.r][1]}">${RARITY[h.r][0]} · Kekuatan ${p.name} (${p.desc}) · Dukungan +${SUPPORT[h.r] * 100}%</p>
  <b>Bab 1: ${p.name} Pertama</b>
  <p>${NAMA[h.v]} dulunya ${ASAL[h.v]}. Saat pasukan bayangan membakar jalan menuju rumahnya, ia ${TUGAS[h.c]}.</p>
  <p>Di malam paling gelap, kekuatan ${p.name} bangkit dalam dirinya. Ia sadar tak bisa menang sendirian, lalu bergabung dengan penjaga Benteng Piksel.</p><p>${AKHIR[h.r]}</p>` + btn('Kembali', 'stories()') + btn('Tutup', 'tutup()'));
}
function stories() {
  show('<h3>Kisah Karakter</h3><div class="row">' + Object.keys(S.own).map(id => card(+id, powerOf(+id).name, `story(${id})`)).join('') + '</div>' + btn('Tutup', 'tutup()'));
}

// ===== 10 bos, tiap 10 level =====
const BOSS = [['Raja Lumpur','#8a6a40','summon'],['Ratu Pasir','#d9a640','regen'],['Mata Gurun','#c05030','stun'],['Panglima Es','#6ab8e8','imun'],['Yeti Agung','#cfe8ff','regen'],['Cacing Gua','#8a5a90','summon'],['Penjaga Kristal','#40c8c0','stun'],['Jenderal Bayang','#403060','imun'],['Naga Lava','#e85020','regen'],['Kaisar Kegelapan','#b01050','all']];
const bossNow = () => BOSS[Math.max(0, Math.floor(G.level / 10) - 1)];
const baseSpawn = spawn;
spawn = function (type, at) {
  baseSpawn(type, at);
  if (type !== 8) return;
  const f = G.foes[G.foes.length - 1]; f.timer = 6;
  toast('BOS: ' + bossNow()[0]);
};
const baseSprite = sprite;
sprite = function (shape, b, h) { return baseSprite(shape, shape === 'golem' && b === '#c03050' && G ? bossNow()[1] : b, h); };
const baseUpdate = update;
update = function (dt) {
  baseUpdate(dt);
  if (!G || G.over || G.pause) return;
  for (const f of G.foes.filter(f => f.type === 8)) {
    const a = bossNow()[2], all = a === 'all';
    if (a === 'regen' || all) f.hp = Math.min(f.max, f.hp + f.max * .008 * dt);
    if (a === 'imun' || all) f.stun = f.slow = 0;
    if ((f.timer -= dt) > 0) continue;
    f.timer = 6;
    if (a === 'summon' || all) for (let k = 0; k < 3; k++) baseSpawn(1, { ...f, x: f.x + k * 6 - 6 });
    if (a === 'stun' || all) { G.towers.filter(() => Math.random() < .4).forEach(t => t.cool = 2.5); toast(bossNow()[0] + ' melumpuhkan menara!'); }
  }
  G.done ||= {};
  if ((G.scan = (G.scan || 0) - dt) <= 0) { G.scan = .5; checkEvents(); }
};
const baseHome = home;
home = function () {
  baseHome();
  ui.insertAdjacentHTML('beforeend', `<div style="position:absolute;left:12px;bottom:12px;display:flex;flex-direction:column;gap:8px">${btn('📖 KISAH', 'stories()')}${btn('✨ LOPOKI', 'eventBook()')}</div>`);
};
home();
