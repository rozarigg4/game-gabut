const $ = id => document.getElementById(id);
const cv = $('c'), g = cv.getContext('2d'), ui = $('ui'), modal = $('modal');
const fit = () => $('stage').style.transform = `scale(${Math.min(innerWidth / 640, innerHeight / 360)})`;
addEventListener('resize', fit); fit();

// ---------- simpanan ----------
let S = { name: 'Pemain', face: 0, xp: 0, max: 1, stars: {}, gem: 0, up: [0, 0, 0], sound: true, dmg: true, auto: false, ach: [], kills: 0, day: '', seen: [] };
try { Object.assign(S, JSON.parse(localStorage.getItem('benteng'))); } catch (e) {}
function save() { S.t = Date.now(); try { localStorage.setItem('benteng', JSON.stringify(S)); } catch (e) {} window.simpanAwan?.(); }
let ac;
function beep(f, d = .07) {
  if (!S.sound) return;
  try {
    ac ||= new AudioContext(); const o = ac.createOscillator(), v = ac.createGain();
    o.type = 'square'; o.frequency.value = f; v.gain.setValueAtTime(.04, ac.currentTime);
    v.gain.exponentialRampToValueAtTime(.001, ac.currentTime + d);
    o.connect(v).connect(ac.destination); o.start(); o.stop(ac.currentTime + d);
  } catch (e) {}
}

// ---------- sprite piksel 16x16 ----------
// o garis, b badan, d bayangan, s kulit, h topi, w mata, p pupil, m mulut, r pipi
const SHAPES = {
  hero: '......oooo......|....oohhhhoo....|...ohhhhhhhho...|..ohhhhhhhhhho..|..oooooooooooo..|...osssssssso...|...oswpsswpso...|...oswpsswpso...|...orssmmssro...|....osssssso....|...obbbbbbbbo...|..osobbbbbboso..|..ooobbbbbbooo..|....obbddbbo....|....odo..odo....|....ooo..ooo....',
  slime: '................|................|......oooo......|....oobbbboo....|...obbbbbbbbo...|..obwwbbbbbbbo..|..obwbbbbbbbbo..|.obbwpbbbbwpbbo.|.obbwpbbbbwpbbo.|.obrbbbmmbbbrbo.|obbbbbbmmbbbbbbo|obbbbbbbbbbbbbbo|obbbbbbbbbbbbbbo|odbbbbbbbbbbbbdo|.odddddddddddd o.|..oooooooooooo..',
  ghost: '......oooo......|....oobbbboo....|...obbbbbbbbo...|..obbbbbbbbbbo..|..obwwbbbbwwbo..|..obwpbbbbwpbo..|..obwpbbbbwpbo..|..obbbbbbbbbbo..|..obbbbmmbbbbo..|..obbbbmmbbbbo..|..obbbbbbbbbbo..|..obbbbbbbbbbo..|..obbbbbbbbbbo..|..obdbbdbbdbbo..|..oo.oo.oo.ooo..|................',
  bat: '................|................|oo....o..o....oo|obo..obooboo.obo|obbo.obbbbo.obbo|obbboobbbboobbbo|obbbbbwpbwpbbbbo|odbbbbwpbwpbbbdo|.odbbbbbbbbbbdo.|..odbbbmmbbbdo..|...oobbwwbboo...|.....obbbbo.....|......oooo......|................|................|................',
  golem: '....oooooooo....|...obbbbbbbbo...|...obddbbddbo...|...obwpbbwpbo...|...obbbbbbbbo...|...obbmmmmbbo...|.ooobbbbbbbbooo.|obbbobbbbbbobbbo|obbbobbddbbobbbo|obbbobbddbbobbbo|obdbobbbbbbobdbo|.ooobbbbbbbbooo.|...obbbooobbbo..|...obbbo.obbbo..|...odddo.odddo..|...ooooo.ooooo..'
};
const cache = {};
function sprite(shape, b, h = '#c33') {
  const key = shape + b + h; if (cache[key]) return cache[key];
  const c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d');
  const col = { o: '#1a1426', b, d: '#0006', s: '#f4c29b', h, w: '#fff', p: '#1a1426', m: '#7a2038', r: '#f08a8a' };
  SHAPES[shape].split('|').forEach((row, j) => [...row.slice(0, 16)].forEach((ch, i) => {
    if (ch === 'd') { x.fillStyle = b; x.fillRect(i, j, 1, 1); }
    if (col[ch]) { x.fillStyle = col[ch]; x.fillRect(i, j, 1, 1); }
  }));
  return cache[key] = c;
}
const FACES = [['#3b6fd4','#c33'],['#2f9e5a','#7a4a22'],['#8a4fd0','#372a6b'],['#d4593b','#e8b830'],['#d44f8a','#ff9ac4'],['#2aa6a6','#eee'],['#555a70','#222'],['#c9a227','#8b1e3f']];
const face = (i, size = 32) => `<img width="${size}" height="${size}" src="${sprite('hero', ...FACES[i]).toDataURL()}">`;

// ---------- data ----------
// nama, harga, jarak, damage, jeda, baju, topi, buka di level, keterangan
const TOWERS = [
  ['Pemanah',60,100,12,.6,'#4c9a4c','#2e5c2e',1,'cepat dan murah'],
  ['Es',80,90,6,.8,'#8fd0f0','#e8faff',3,'melambatkan'],
  ['Bom',110,95,28,1.4,'#555a70','#222',6,'ledakan area'],
  ['Racun',100,95,6,.9,'#7bb83a','#4b2a6b',10,'racun bertahap'],
  ['Petir',140,105,22,1,'#e8c830','#3858a8',15,'menyambar 3'],
  ['Jitu',160,200,80,2,'#8a5a3a','#333',22,'jauh, bisa kritis'],
  ['Api',130,70,7,.15,'#e0602a','#a01818',30,'semburan cepat'],
  ['Bank',120,90,10,1,'#c9a227','#1f6b4a',8,'menghasilkan koin']];
// nama, bentuk, warna, hp, kecepatan, koin, muncul di level
const ENEMIES = [
  ['Slime','slime','#5ac85a',40,38,6,1],['Goblin','hero','#6a8f2a',30,66,7,2],['Kelelawar','bat','#8a5ac8',32,58,8,4],['Golem','golem','#9a8a7a',150,24,15,7],
  ['Hantu','ghost','#dfe8ff',65,42,10,11],['Penyembuh','ghost','#ff9ac4',90,34,14,16],['Slime Besar','slime','#3aa8d8',120,30,12,20],['Ksatria','hero','#8890a8',240,32,20,28],['RAJA','golem','#c03050',900,20,120,5]];
const THEMES = [['Padang','#5aa84a','#52994a','#c9a86a'],['Gurun','#dcb565','#d2aa5c','#a87c48'],['Salju','#dfeaf5','#d2e0ee','#93a9c4'],['Gua','#4a4460','#443e58','#8a7a6a'],['Lava','#5a2a30','#52252c','#c0602a']];
const PATHS = [
  [[-1,2],[5,2],[5,6],[11,6],[11,3],[16,3]], [[-1,6],[3,6],[3,2],[8,2],[8,6],[13,6],[13,2],[16,2]],
  [[-1,1],[13,1],[13,4],[2,4],[2,7],[16,7]], [[-1,4],[4,4],[4,1],[11,1],[11,7],[6,7],[6,4],[16,4]],
  [[-1,7],[2,7],[2,2],[6,2],[6,6],[10,6],[10,2],[14,2],[14,5],[16,5]]];
const ACH = [['Darah pertama',() => S.kills >= 1],['100 musuh',() => S.kills >= 100],['1000 musuh',() => S.kills >= 1000],['Level 10',() => S.max > 10],['Level 50',() => S.max > 50],['Tamat',() => S.stars[100]],['30 bintang',() => stars() >= 30],['Kaya',() => G && G.gold >= 1000]];
const stars = () => Object.values(S.stars).reduce((a, b) => a + b, 0);
const rank = () => 1 + Math.floor(Math.sqrt(S.xp / 60));

// ---------- 120 karakter gacha ----------
// nama, warna, peluang %, pengali damage
const RARITY = [['Biasa','#b8bcc8',55,1],['Langka','#4aa8ff',27,1.25],['Epik','#b566ff',12,1.6],['Legendaris','#ffb020',5,2.1],['Mitos','#ff4f6d',1,3]];
const NAMA = ['Arya','Bima','Citra','Dewi','Eka','Fajar','Gita','Hana','Indra','Jaka','Kirana','Laras','Mega','Nara','Rangga'];
// per 15 varian: 6 biasa, 4 langka, 3 epik, 1 legendaris, 1 mitos
const HEROES = TOWERS.flatMap((t, c) => NAMA.map((n, v) => ({ id: c * 15 + v, c, v, name: n + ' ' + t[0], r: v < 6 ? 0 : v < 10 ? 1 : v < 13 ? 2 : v < 14 ? 3 : 4 })));
// aksesori [x, y, lebar, tinggi, warna], beda tiap varian
const ACC = [[], [[3,4,10,1,'#d33']], [[5,7,3,2,'#222'],[9,7,3,2,'#222']], [[5,10,6,3,'#6a4020']], [[11,0,2,4,'#fff']], [[4,10,8,1,'#2b9']], [[8,7,4,2,'#111']], [[3,0,2,3,'#eee'],[11,0,2,3,'#eee']], [[1,8,2,7,'#8a5a2a']], [[5,10,6,1,'#222']], [[4,11,8,2,'#e33']], [[13,3,2,11,'#ccd'],[12,11,4,1,'#852']], [[6,12,4,3,'#ffd45e']], [[5,0,6,1,'#ffe97a'],[5,1,1,1,'#ffe97a'],[10,1,1,1,'#ffe97a']], [[4,0,2,3,'#ffd45e'],[7,0,2,3,'#ffd45e'],[10,0,2,3,'#ffd45e'],[4,3,8,1,'#ffd45e'],[0,8,2,6,'#f55'],[14,8,2,6,'#f55']]];
const heroCache = {};
function heroImg(id) {
  if (heroCache[id]) return heroCache[id];
  const h = HEROES[id], t = TOWERS[h.c], c = document.createElement('canvas'); c.width = c.height = 16;
  const x = c.getContext('2d');
  x.drawImage(sprite('hero', t[5], h.v ? `hsl(${(h.v * 47 + h.c * 29) % 360},65%,45%)` : t[6]), 0, 0);
  for (const [a, b, w, d, col] of ACC[h.v]) { x.fillStyle = col; x.fillRect(a, b, w, d); }
  return heroCache[id] = c;
}
const pic = (id, n = 32) => `<img width="${n}" height="${n}" src="${heroImg(id).toDataURL()}">`;
S.own ||= { 0: 1 }; S.team ||= [0];
if (!S.gift) { S.gift = 1; S.gem += 100; save(); }
function power(id) { return RARITY[HEROES[id].r][3] * (1 + (Math.min(S.own[id] || 1, 6) - 1) * .1); }

function roll() {
  let x = Math.random() * 100, r = 0;
  while (r < 4 && x >= RARITY[r][2]) x -= RARITY[r++][2];
  const pool = HEROES.filter(h => h.r === r), h = pool[Math.floor(Math.random() * pool.length)];
  const baru = !S.own[h.id];
  S.own[h.id] = (S.own[h.id] || 0) + 1;
  if (baru && S.team.length < 8) S.team.push(h.id);
  return { h, baru };
}
const card = (id, note, click = '') => `<button style="width:96px;height:92px;font-size:9px;padding:2px;border-color:${RARITY[HEROES[id].r][1]};box-shadow:0 0 ${HEROES[id].r * 4}px ${RARITY[HEROES[id].r][1]}" onclick="${click}">${pic(id)}<br><span style="color:${RARITY[HEROES[id].r][1]}">${"★".repeat(HEROES[id].r + 1)}</span><br>${HEROES[id].name}<br><span style="color:${RARITY[HEROES[id].r][1]}">${note}</span></button>`;
function spin(n = 0) {
  const price = n === 10 ? 90 : 10 * n;
  let out = '';
  if (n && S.gem >= price) {
    S.gem -= price;
    for (let i = 0; i < n; i++) { const { h, baru } = roll(); out += card(h.id, RARITY[h.r][0] + (baru ? ' · BARU' : ' · +1')); }
    save(); home(); beep(800, .3);
  } else if (n) out = '<p>Permata kurang. Menangkan level untuk dapat lagi.</p>';
  show(`<h3>Spin Karakter · ${S.gem}◆</h3><small>${RARITY.map(r => `<span style="color:${r[1]}">${r[0]} ${r[2]}%</span>`).join(' · ')}</small>
    <div class="row">${btn('Spin 1x (10◆)', 'spin(1)', 'go')}${btn('Spin 10x (90◆)', 'spin(10)', 'go')}</div><div class="row">${out}</div>${btn('Tutup', 'tutup()')}`);
}
function team() {
  const list = Object.keys(S.own).map(Number).sort((a, b) => HEROES[b].r - HEROES[a].r || a - b);
  show(`<h3>Tim ${S.team.length}/8 · Koleksi ${list.length}/${HEROES.length}</h3><small>Klik untuk masuk atau keluar tim. Duplikat menambah damage (maks +50%).</small>
    <div class="row">${list.map(id => card(id, (S.team.includes(id) ? '✔ TIM ' : '') + 'x' + power(id).toFixed(2), `toggleTeam(${id})`)).join('')}</div>${btn('Tutup', 'tutup()')}`);
}
function toggleTeam(id) {
  const i = S.team.indexOf(id);
  if (i >= 0) { if (S.team.length > 1) S.team.splice(i, 1); }
  else if (S.team.length < 8) S.team.push(id);
  const top = modal.scrollTop; save(); team(); modal.scrollTop = top;
}

// ---------- permainan ----------
let G = null, sel = null, pickT = null, mouse = null;
function path(level) {
  const base = PATHS[level % PATHS.length], flip = Math.floor(level / 5) % 2;
  return base.map(([x, y]) => [x * 40 + 20, (flip ? 8 - y : y) * 40 + 20]);
}
function onPath(cx, cy) {
  const x = cx * 40 + 20, y = cy * 40 + 20;
  return G.path.slice(1).some(([bx, by], i) => { const [ax, ay] = G.path[i]; return x >= Math.min(ax, bx) && x <= Math.max(ax, bx) && y >= Math.min(ay, by) && y <= Math.max(ay, by); });
}
function start(level) {
  G = { level, path: path(level), theme: THEMES[Math.floor((level - 1) / 20)], gold: 180 + S.up[1] * 30 + Math.min(level, 40) * 3, lives: 20 + S.up[2] * 3,
    wave: 0, waves: Math.min(5 + Math.floor(level / 10), 12), queue: [], foes: [], towers: [], fx: [], shots: [], gap: 0, speed: 1, pause: false, over: false, cd: [0, 0, 0], wait: 12 };
  G.full = G.lives; sel = pickT = null; modal.style.display = 'none'; hud();
  if (level % 10 === 0) toast('Level bos!');
}
function wave() {
  if (!G || G.over || G.wave >= G.waves || G.queue.length) return;
  if (G.wave && G.wait > 0) G.gold += Math.floor(G.wait);
  G.wave++; G.wait = 15;
  const pool = ENEMIES.map((e, i) => i).filter(i => i < 8 && ENEMIES[i][6] <= G.level);
  for (let i = 0; i < 6 + G.wave + Math.floor(G.level / 8); i++) G.queue.push(pool[(i * 3 + G.wave + Math.floor(i / 4)) % pool.length]);
  if (G.level % 10 === 0 && G.wave === G.waves) G.queue.push(8);
  beep(330, .2); hud();
}
function spawn(type, at) {
  const e = ENEMIES[type], hp = e[3] * (1 + G.level * .09 + G.wave * .08);
  if (!S.seen.includes(type)) S.seen.push(type);
  G.foes.push({ type, hp, max: hp, x: at?.x ?? G.path[0][0], y: at?.y ?? G.path[0][1], i: at?.i ?? 1, dist: at?.dist ?? 0, slow: 0, poison: 0, stun: 0, hit: 0 });
}
const text = (x, y, t, c = '#fff') => G.fx.push({ x, y, t, c, life: .7 });
function hurt(f, n) {
  if (f.hp <= 0) return;
  f.hp -= n; f.hit = .1;
  if (S.dmg && n >= 5) text(f.x, f.y - 10, Math.round(n));
  if (f.hp > 0) return;
  G.gold += ENEMIES[f.type][5]; S.kills++; S.xp++;
  text(f.x, f.y, '+' + ENEMIES[f.type][5], '#ffd45e'); beep(180);
  if (f.type === 6) for (let k = 0; k < 2; k++) spawn(0, { ...f, x: f.x + k * 8 - 4 });
}
function fire(t, f) {
  const [, , , dmg] = TOWERS[t.type]; let n = dmg * power(t.h) * (1 + (t.lv - 1) * .7) * (1 + S.up[0] * .1);
  G.shots.push({ x: t.x, y: t.y, tx: f.x, ty: f.y, c: TOWERS[t.type][5], life: .12 });
  if (t.type === 1) f.slow = 1.5 + t.lv * .3;
  if (t.type === 3) f.poison = 3, f.pdmg = n;
  if (t.type === 5 && Math.random() < .2) { n *= 2.5; text(f.x, f.y - 22, 'KRITIS', '#ff6'); }
  if (t.type === 2) { G.foes.filter(o => Math.hypot(o.x - f.x, o.y - f.y) < 45).forEach(o => hurt(o, n)); G.fx.push({ x: f.x, y: f.y, r: 45, life: .25 }); }
  else if (t.type === 4) G.foes.filter(o => Math.hypot(o.x - f.x, o.y - f.y) < 70).slice(0, 3).forEach(o => hurt(o, n));
  else hurt(f, n);
}
function update(dt) {
  if (!G || G.over || G.pause) return;
  G.cd = G.cd.map(c => Math.max(0, c - dt));
  if (G.queue.length && (G.gap -= dt) <= 0) { spawn(G.queue.shift()); G.gap = .7; }
  if (!G.queue.length && G.wave < G.waves) { G.wait -= dt; if (G.wave && (S.auto && !G.foes.length || G.wait <= 0)) wave(); }
  for (const f of G.foes) {
    const e = ENEMIES[f.type];
    f.hit -= dt; f.slow -= dt; f.stun -= dt;
    if (f.poison > 0) { f.poison -= dt; f.hp -= f.pdmg * dt; if (f.hp <= 0) { f.hp = .1; hurt(f, 1); } }
    if (f.type === 5) G.foes.forEach(o => { if (o !== f && o.hp > 0 && Math.hypot(o.x - f.x, o.y - f.y) < 50) o.hp = Math.min(o.max, o.hp + 8 * dt); });
    if (f.hp <= 0 || f.stun > 0) continue;
    let move = e[4] * dt * (f.slow > 0 && f.type !== 4 ? .5 : 1);
    while (move > 0 && f.i < G.path.length) {
      const [px, py] = G.path[f.i], d = Math.hypot(px - f.x, py - f.y);
      if (d <= move) { f.x = px; f.y = py; f.i++; move -= d; f.dist += d; }
      else { f.x += (px - f.x) / d * move; f.y += (py - f.y) / d * move; f.dist += move; move = 0; }
    }
    if (f.i >= G.path.length) { f.hp = 0; G.lives -= f.type === 8 ? 10 : 1; beep(70, .2); }
  }
  for (const t of G.towers) {
    if ((t.cool -= dt) > 0) continue;
    if (t.type === 7 && (t.uang = (t.uang ?? 6) - dt) <= 0 && (G.queue.length || G.foes.length)) { const u = Math.round(20 * t.lv * power(t.h)); G.gold += u; text(t.x, t.y - 14, '+' + u, '#ffd45e'); t.uang = 6; }
    const range = TOWERS[t.type][2] + t.lv * 8;
    const list = G.foes.filter(f => f.hp > 0 && Math.hypot(f.x - t.x, f.y - t.y) <= range);
    if (!list.length) continue;
    const by = [f => f.dist, f => f.hp, f => -Math.hypot(f.x - t.x, f.y - t.y)][t.mode];
    fire(t, t.aim = list.reduce((a, b) => by(b) > by(a) ? b : a)); t.cool = TOWERS[t.type][4];
  }
  G.foes = G.foes.filter(f => f.hp > 0);
  for (const list of [G.fx, G.shots]) for (const o of list) { o.life -= dt; if (o.t) o.y -= 20 * dt; }
  G.fx = G.fx.filter(o => o.life > 0); G.shots = G.shots.filter(o => o.life > 0);
  for (const [name, ok] of ACH) if (!S.ach.includes(name) && ok()) { S.ach.push(name); S.gem += 5; toast('Prestasi: ' + name + ' (+5 permata)'); }
  if (G.lives <= 0) end(false);
  else if (G.wave === G.waves && !G.queue.length && !G.foes.length) end(true);
}
function end(win) {
  G.over = true;
  const n = !win ? 0 : G.lives >= G.full ? 3 : G.lives >= G.full / 2 ? 2 : 1, gain = win ? Math.max(0, n - (S.stars[G.level] || 0)) * 5 + 10 : 0;
  if (win) { S.stars[G.level] = Math.max(n, S.stars[G.level] || 0); S.max = Math.max(S.max, Math.min(100, G.level + 1)); S.gem += gain; S.xp += 20 + G.level; }
  save(); beep(win ? 700 : 90, .5);
  show(`<h2>${win ? 'MENANG! ' + '★'.repeat(n) : 'KALAH'}</h2><p>Level ${G.level} · permata +${gain}</p><div class="row">
    ${btn('Ulang', `start(${G.level})`)}${win && G.level < 100 ? btn('Lanjut ▶', `start(${G.level + 1})`) : ''}${btn('Beranda', 'home()')}</div>`);
}

// ---------- antarmuka ----------
const btn = (t, f, c = '') => `<button class="${c}" onclick="${f}">${t}</button>`;
function show(html) { modal.innerHTML = html; modal.style.display = 'block'; }
const tutup = () => { modal.style.display = 'none'; if (G && !G.over) G.pause = false; };
let toastT = 0, toastMsg = '';
const toast = m => { toastMsg = m; toastT = 2.5; };
function home() {
  G = null; modal.style.display = 'none';
  const lv = rank(), a = 60 * (lv - 1) ** 2, b = 60 * lv ** 2;
  ui.innerHTML = `<div class="p" style="left:8px;top:8px;display:flex;gap:7px;cursor:pointer" onclick="profile()">${face(S.face, 40)}<div><b id="pname"></b><br>Lv ${lv} · ${stars()}★ · ${S.gem}◆<div style="width:100px;height:6px;background:#000"><div style="width:${100 * (S.xp - a) / (b - a)}%;height:6px;background:#6f6"></div></div></div></div>
  <div style="position:absolute;top:8px;right:8px" class="row">${btn('Toko', 'shop()')}${btn('Prestasi', 'achievements()')}${btn('Musuh', 'bestiary()')}${btn('Hadiah', 'daily()')}${btn('Opsi', 'options()')}${btn('?', 'help()')}</div>
  <h1 style="position:absolute;width:100%;top:58px;text-align:center;font-size:40px;margin:0;color:#ffd45e;text-shadow:4px 4px #7a2038;pointer-events:none">BENTENG PIKSEL</h1>
  <div style="position:absolute;right:12px;bottom:12px;display:flex;flex-direction:column;gap:8px">${btn('▶ PLAY', `start(${S.max})`, 'go')}${btn('🎲 SPIN', 'spin()', 'go')}${btn('TIM KARAKTER', 'team()')}${btn('PILIH LEVEL', `levels(${Math.floor((S.max - 1) / 20)})`)}</div>`;
  $('pname').textContent = S.name;
}
function levels(p) {
  let h = '<div class="row">' + THEMES.map((t, i) => btn(t[0], `levels(${i})`, i === p ? 'on' : '')).join('') + '</div><div class="row">';
  for (let l = p * 20 + 1; l <= p * 20 + 20; l++) h += `<button style="width:96px;height:46px" ${l > S.max ? 'disabled' : ''} onclick="start(${l})">${l}${l % 10 ? '' : ' ♛'}<br>${l > S.max ? '🔒' : '★'.repeat(S.stars[l] || 0) || '·'}</button>`;
  show(h + '</div>' + btn('Tutup', 'tutup()'));
}
function profile() {
  show(`<h3>Profil</h3><input id="nm" maxlength="12"><div class="row">${FACES.map((f, i) => btn(face(i), `S.face=${i};setName();profile()`, i === S.face ? 'on' : '')).join('')}</div>${btn('Simpan', 'setName();home()')}`);
  $('nm').value = S.name;
}
function setName() { S.name = $('nm').value.trim() || 'Pemain'; save(); }
function shop() {
  show(`<h3>Toko · ${S.gem}◆</h3>` + ['Damage +10%', 'Koin awal +30', 'Nyawa +3'].map((n, i) => { const cost = 10 + S.up[i] * 10; return `<div class="row">${n} (Lv ${S.up[i]}/5) <button ${S.up[i] >= 5 || S.gem < cost ? 'disabled' : ''} onclick="S.gem-=${cost};S.up[${i}]++;save();home();shop()">${cost}◆</button></div>`; }).join('') + btn('Tutup', 'tutup()'));
}
const achievements = () => show('<h3>Prestasi</h3>' + ACH.map(([n]) => `<p>${S.ach.includes(n) ? '🏆' : '🔒'} ${n}</p>`).join('') + btn('Tutup', 'tutup()'));
const bestiary = () => show('<h3>Buku Musuh</h3><div class="row">' + ENEMIES.map((e, i) => `<div class="p" style="position:static;width:110px">${S.seen.includes(i) ? `<img width="40" src="${sprite(e[1], e[2]).toDataURL()}"><br>${e[0]}<br>HP ${e[3]}` : '<br>???<br><br>'}</div>`).join('') + '</div>' + btn('Tutup', 'tutup()'));
function daily() {
  const d = new Date().toDateString(), ok = S.day !== d;
  if (ok) { S.day = d; S.gem += 10; save(); home(); }
  show(`<h3>Hadiah Harian</h3><p>${ok ? '+10 permata!' : 'Sudah diambil. Kembali besok.'}</p>` + btn('Tutup', 'tutup()'));
}
const options = () => show('<h3>Opsi</h3>' + [['sound', 'Suara'], ['dmg', 'Angka damage'], ['auto', 'Gelombang otomatis']].map(([k, n]) => `<div class="row">${btn(n + ': ' + (S[k] ? 'ON' : 'OFF'), `S.${k}=!S.${k};save();options()`)}</div>`).join('') + btn('Layar penuh', 'document.documentElement.requestFullscreen?.()') + btn('Hapus data', 'wipe()') + btn('Tutup', 'tutup()'));
const wipe = () => show('<h3>Hapus semua kemajuan?</h3>' + btn('Ya, hapus', "localStorage.removeItem('benteng');location.reload()") + btn('Batal', 'tutup()'));
const help = () => show('<h3>Cara Main</h3><p>Dapatkan karakter lewat Spin, atur di Tim, pilih di bawah lalu klik petak di luar jalur.<br>Klik menara untuk upgrade, jual, atau ganti target.<br>Spasi: panggil gelombang · P: jeda · 1-8: menara<br>Panggil lebih awal = bonus koin.</p>' + btn('Tutup', 'tutup()'));

function hud() {
  if (!G) return;
  ui.innerHTML = `<div class="p" style="left:4px;top:3px" id="info"></div>
  <div style="position:absolute;right:4px;top:4px" class="row">${btn('Gelombang ▶', 'wave()')}${['☄', '❄', '💰'].map((s, i) => `<button id="sk${i}" onclick="skill(${i})"></button>`).join('')}${btn(G.speed + 'x', 'G.speed=G.speed%3+1;hud()')}${btn(G.pause ? '▶' : '⏸', 'G.pause=!G.pause;hud()')}${btn('✕', 'quit()')}</div>
  <div style="position:absolute;left:0;right:0;bottom:2px;display:flex;justify-content:center;gap:3px">${sel ? panel() : S.team.map((id, i) => { const t = TOWERS[HEROES[id].c]; return `<button style="width:76px;font-size:10px;padding:1px;border-color:${RARITY[HEROES[id].r][1]}" class="${pickT === i ? 'on' : ''}" title="${HEROES[id].name}: ${t[8]}" onclick="choose(${i})">${pic(id, 24)}<br>${t[0]} ${t[1]}</button>`; }).join('')}</div>`;
}
const cost = t => TOWERS[t.type][1] * t.lv;
const panel = () => `<div class="p" style="position:static">${HEROES[sel.h].name} Lv${sel.lv} <button ${sel.lv >= 3 ? 'disabled' : ''} onclick="upgrade()">${sel.lv >= 3 ? 'MAKS' : 'Upgrade ' + cost(sel)}</button> ${btn('Jual', 'sell()')} ${btn('Target: ' + ['terdepan', 'terkuat', 'terdekat'][sel.mode], 'sel.mode=(sel.mode+1)%3;hud()')} ${btn('✕', 'sel=null;hud()')}</div>`;
function choose(i) { if (S.team[i] !== undefined) { pickT = pickT === i ? null : i; sel = null; hud(); } }
function upgrade() { if (sel.lv < 3 && G.gold >= cost(sel)) { G.gold -= cost(sel); sel.spent += cost(sel); sel.lv++; beep(600); hud(); } else toast('Koin kurang'); }
function sell() { G.gold += Math.floor(sel.spent * .7); G.towers = G.towers.filter(t => t !== sel); sel = null; hud(); }
function skill(i) {
  if (G.over || G.cd[i] > 0) return;
  if (i === 0) G.foes.forEach(f => hurt(f, 60 + G.level * 3));
  if (i === 1) G.foes.forEach(f => f.stun = 3);
  if (i === 2) G.gold += 80;
  G.cd[i] = [30, 25, 45][i]; beep(120 + i * 200, .4);
}
function quit() { G.pause = true; show('<h3>Keluar level?</h3>' + btn('Lanjut main', 'tutup();hud()') + btn('Ulang', `start(${G.level})`) + btn('Beranda', 'home()')); }

const cell = e => { const r = cv.getBoundingClientRect(); return [Math.floor((e.clientX - r.left) / r.width * 16), Math.floor((e.clientY - r.top) / r.height * 9)]; };
cv.onpointermove = e => mouse = cell(e);
cv.onpointerdown = e => {
  if (!G || G.over) return;
  const [cx, cy] = cell(e), x = cx * 40 + 20, y = cy * 40 + 20, t = G.towers.find(o => o.x === x && o.y === y);
  if (t) { sel = t; pickT = null; return hud(); }
  if (pickT === null) { sel = null; return hud(); }
  if (onPath(cx, cy) || cy < 1 || cy > 7) return toast('Tidak bisa di situ');
  const h = S.team[pickT], price = TOWERS[HEROES[h].c][1];
  if (G.gold < price) return toast('Koin kurang');
  G.gold -= price; G.towers.push({ type: HEROES[h].c, h, x, y, lv: 1, cool: 0, mode: 0, spent: price }); beep(440);
};
addEventListener('keydown', e => {
  if (!G || G.over) return;
  if (e.code === 'Space') { e.preventDefault(); wave(); }
  if (e.code === 'KeyP') { G.pause = !G.pause; hud(); }
  if (e.key >= '1' && e.key <= '8') choose(e.key - 1);
});

// ---------- gambar ----------
function draw(now) {
  const th = G ? G.theme : THEMES[0], p = G ? G.path : path(1);
  for (let x = 0; x < 16; x++) for (let y = 0; y < 9; y++) {
    g.fillStyle = th[(x + y) % 2 ? 1 : 2]; g.fillRect(x * 40, y * 40, 40, 40);
    g.fillStyle = '#0002'; g.fillRect(x * 40 + (x * 13 + y * 7) % 34, y * 40 + (x * 5 + y * 11) % 34, 4, 4);
  }
  for (const [w, c] of [[38, '#0005'], [32, th[3]]]) {
    g.strokeStyle = c; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
  }
  window.hias?.();
  g.imageSmoothingEnabled = false; g.textAlign = 'center'; g.font = 'bold 11px monospace';
  if (!G) {


    return;
  }
  const [ex, ey] = p[p.length - 1]; g.fillStyle = '#8890a8'; g.fillRect(ex - 58, ey - 20, 40, 34); for (let i = 0; i < 3; i++) g.fillRect(ex - 58 + i * 15, ey - 28, 10, 8); g.fillStyle = '#3a2a20'; g.fillRect(ex - 45, ey - 2, 14, 16);
  for (const t of G.towers) {
    g.fillStyle = '#0006'; g.fillRect(t.x - 16, t.y + 10, 32, 8);
    const k = t.aim && t.cool > TOWERS[t.type][4] - .14 ? 6 : 0, a = t.aim ? Math.atan2(t.aim.y - t.y, t.aim.x - t.x) : 0;
    g.drawImage(heroImg(t.h), t.x - 22 + Math.cos(a) * k, t.y - 30 + Math.sin(a) * k + Math.sin(now / 250 + t.x) * 1.5, 44, 44);
    g.fillStyle = '#ffd45e'; g.fillText('★'.repeat(t.lv), t.x, t.y + 20);
  }
  for (const f of G.foes) {
    const e = ENEMIES[f.type], s = f.type === 8 ? 58 : f.type === 6 ? 40 : 30, bob = Math.sin(now / 100 + f.dist / 8) * 2;
    g.globalAlpha = f.hit > 0 ? .5 : 1; g.drawImage(sprite(e[1], e[2]), f.x - s / 2, f.y - s / 2 + bob, s, s); g.globalAlpha = 1;
    g.fillStyle = '#000'; g.fillRect(f.x - 13, f.y - s / 2 - 5, 26, 4);
    g.fillStyle = f.slow > 0 || f.stun > 0 ? '#6cf' : f.poison > 0 ? '#b6f' : '#6e6'; g.fillRect(f.x - 12, f.y - s / 2 - 4, 24 * f.hp / f.max, 2);
  }
  for (const s of G.shots) { g.strokeStyle = s.c; g.lineWidth = 3; g.beginPath(); g.moveTo(s.x, s.y - 8); g.lineTo(s.tx, s.ty); g.stroke(); }
  for (const o of G.fx) if (o.t) { g.fillStyle = o.c; g.fillText(o.t, o.x, o.y); } else { g.fillStyle = '#fa35'; g.beginPath(); g.arc(o.x, o.y, o.r, 0, 7); g.fill(); }
  const t = sel || (pickT !== null && mouse ? { type: HEROES[S.team[pickT]].c, x: mouse[0] * 40 + 20, y: mouse[1] * 40 + 20, lv: 1 } : null);
  if (t) { g.fillStyle = '#fff2'; g.strokeStyle = '#fff'; g.lineWidth = 1; g.beginPath(); g.arc(t.x, t.y, TOWERS[t.type][2] + t.lv * 8 || 20, 0, 7); g.fill(); g.stroke(); }
}
let last = 0;
function loop(now) {
  const dt = Math.min((now - last) / 1000, .05); last = now;
  if (G) for (let i = 0; i < G.speed; i++) update(dt);
  draw(now);
  if (toastT > 0) { toastT -= dt; g.textAlign = 'center'; g.font = 'bold 14px monospace'; g.fillStyle = '#000c'; g.fillRect(150, 44, 340, 22); g.fillStyle = '#ffd45e'; g.fillText(toastMsg, 320, 59); }
  if (G && $('info')) {
    $('info').textContent = `Lv ${G.level} · ❤${G.lives} · 🪙${Math.floor(G.gold)} · ${G.wave}/${G.waves}${!G.queue.length && G.wave && G.wave < G.waves ? ' (' + Math.ceil(G.wait) + 's)' : ''}`;
    ['☄', '❄', '💰'].forEach((s, i) => { const b = $('sk' + i); if (b) { b.textContent = G.cd[i] > 0 ? Math.ceil(G.cd[i]) : s; b.disabled = G.cd[i] > 0; } });
  }
  requestAnimationFrame(loop);
}
home(); requestAnimationFrame(loop);
