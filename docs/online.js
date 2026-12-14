// ===== akun, simpan awan, teman, VS, main berdua, hiasan map =====
const sb = window.supabase?.createClient('https://fuslbullpnrsapfeixct.supabase.co', 'sb_publishable_LV83IQ2HAoN9s0vyfTboKw_lV-TpY2U');
let aku = null, lobby = null, room = null, kirimT = 0, simpanT = 0;
const daring = {};
const aman = s => String(s).replace(/[^a-z0-9_]/g, '');
const tutupBtn = () => btn('Tutup', 'tutup()');

// ----- akun -----
function akun(msg = '') {
  if (!sb) return show('<h3>Online tidak tersedia</h3><p>Periksa internet lalu muat ulang.</p>' + tutupBtn());
  if (aku) return show(`<h3>Akun: ${aku.name}</h3><p>Kemajuan tersimpan online. Lv ${rank()}</p>` + btn('Keluar akun', 'keluar()') + tutupBtn());
  show(`<h3>Masuk / Daftar</h3><input id="un" maxlength="12" placeholder="nama"><br><br><input id="pw" type="password" placeholder="password"><p>${msg}</p>
  <div class="row">${btn('Masuk', "masuk(false)", 'go')}${btn('Daftar baru', 'masuk(true)')}${btn('Main tanpa akun', 'tutup()')}</div><small>Nama 3-12 huruf/angka. Password minimal 6. Lupa password tidak bisa dipulihkan.</small>`);
}
async function masuk(daftar) {
  const name = $('un').value.trim().toLowerCase(), password = $('pw').value;
  if (!/^[a-z0-9_]{3,12}$/.test(name) || password.length < 6) return akun('Nama atau password belum sesuai.');
  const cred = { email: name + '@benteng-piksel.game', password };
  const { data, error } = daftar ? await sb.auth.signUp(cred) : await sb.auth.signInWithPassword(cred);
  if (error) return akun(/already/i.test(error.message) ? 'Nama itu sudah dipakai.' : /invalid login/i.test(error.message) ? 'Nama atau password salah.' : error.message);
  if (!data.session) return akun('Matikan "Confirm email" di Supabase.');
  await muat(data.session.user);
}
async function muat(user) {
  const name = user.email.split('@')[0];
  let { data: p, error } = await sb.from('players').select('*').eq('id', user.id).maybeSingle();
  if (error) return akun('Database belum siap. Jalankan supabase.sql dulu.');
  if (!p) ({ data: p, error } = await sb.from('players').insert({ id: user.id, name }).select().single());
  if (error) return akun(error.message);
  const { data: s, error: e2 } = await sb.from('saves').select('data').eq('id', user.id).maybeSingle();
  if (e2) return akun(e2.message);
  aku = p;
  const awan = s?.data;
  if (awan?.akun && (S.akun !== name || awan.t > (S.t || 0))) { localStorage.setItem('benteng', JSON.stringify(awan)); return location.reload(); }
  if (!awan?.akun && S.akun && S.akun !== name) { localStorage.setItem('benteng', JSON.stringify({ akun: name, name })); return location.reload(); }
  S.akun = name; S.name = name; save(); gabungLobby(); home();
}
async function kirimAwan() {
  if (!aku || S.akun !== aku.name) return;
  await sb.from('saves').upsert({ id: aku.id, data: S });
  await sb.from('players').update({ level: rank() }).eq('id', aku.id);
}
window.simpanAwan = () => { clearTimeout(simpanT); simpanT = setTimeout(kirimAwan, 1500); };
async function keluar() { await kirimAwan(); await sb.auth.signOut(); localStorage.removeItem('benteng'); location.reload(); }

// ----- lobi, teman, undangan -----
function gabungLobby() {
  if (lobby) return;
  lobby = sb.channel('lobi', { config: { presence: { key: aku.name } } });
  lobby.on('presence', { event: 'sync' }, () => { for (const k in daring) delete daring[k]; Object.assign(daring, lobby.presenceState()); })
    .on('broadcast', { event: 'ajak' }, ({ payload: u }) => {
      if (u.ke !== aku.name || room || (G && !G.over)) return;
      show(`<h3>${aman(u.dari)} mengajakmu!</h3><p>${u.mode === 'vs' ? 'VS' : 'Main berdua'} · level ${+u.level}</p>` + (rank() < 10 ? '<p>Butuh Lv 10.</p>' : btn('Terima', `terima('${aman(u.room)}','${u.mode === 'vs' ? 'vs' : 'duo'}',${+u.level},'${aman(u.dari)}')`, 'go')) + btn('Tolak', 'tutup()'));
    })
    .subscribe(st => { if (st === 'SUBSCRIBED') lobby.track({ on: true }); });
}
let pilih = { mode: 'vs', level: 10 };
async function online(msg = '') {
  if (!aku) return akun('Masuk dulu untuk main online.');
  const { data: f = [] } = await sb.from('friends').select('*');
  const ids = [...new Set((f || []).flatMap(x => [x.a, x.b]))].filter(i => i !== aku.id);
  const { data: ps } = ids.length ? await sb.from('players').select('*').in('id', ids) : { data: [] };
  const siapa = id => ps.find(p => p.id === id);
  const daftar = (f || []).map(x => {
    const lain = siapa(x.a === aku.id ? x.b : x.a); if (!lain) return '';
    const on = daring[lain.name];
    const aksi = x.status === 'ok' ? (on ? btn('Ajak', `ajak('${lain.name}')`, 'go') : '') : x.b === aku.id ? btn('Terima', `setuju('${x.a}')`) : 'menunggu';
    return `<div class="row">${on ? '🟢' : '⚪'} ${lain.name} · Lv ${lain.level} ${aksi} ${btn('✕', `hapusTeman('${x.a}','${x.b}')`)}</div>`;
  }).join('');
  show(`<h3>Online · ${aku.name} · Lv ${rank()}</h3><input id="cari" maxlength="12" placeholder="nama teman"> ${btn('Tambah', 'tambah()')}<p>${msg}</p>
  <div class="row">${btn('VS', "pilih.mode='vs';online()", pilih.mode === 'vs' ? 'on' : '')}${btn('Main berdua', "pilih.mode='duo';online()", pilih.mode === 'duo' ? 'on' : '')}</div>
  <div class="row">${Array.from({ length: 10 }, (_, i) => btn((i + 1) * 10, `pilih.level=${(i + 1) * 10};online()`, pilih.level === (i + 1) * 10 ? 'on' : '')).join('')}</div>
  ${daftar || '<p>Belum ada teman.</p>'}<div class="row">${btn('Segarkan', 'online()')}${tutupBtn()}</div>`);
}
async function tambah() {
  const n = $('cari').value.trim().toLowerCase();
  const { data: p } = await sb.from('players').select('*').eq('name', aman(n)).maybeSingle();
  if (!p || p.id === aku.id) return online('Nama tidak ditemukan.');
  const { data: ada } = await sb.from('friends').select('*').eq('a', p.id).eq('b', aku.id).maybeSingle();
  if (ada) return setuju(p.id);
  const { error } = await sb.from('friends').insert({ a: aku.id, b: p.id });
  online(error ? 'Permintaan sudah ada.' : 'Permintaan dikirim.');
}
async function setuju(a) { await sb.from('friends').update({ status: 'ok' }).eq('a', a).eq('b', aku.id); online(); }
async function hapusTeman(a, b) { await sb.from('friends').delete().eq('a', a).eq('b', b); online(); }

// ----- room -----
function buka(id, mode, level, host, lawan) {
  room = { id, mode, level, host, lawan, mulai: false };
  room.ch = sb.channel('room-' + id);
  room.ch.on('broadcast', { event: 'm' }, ({ payload }) => terimaPesan(payload))
    .subscribe(st => { if (st === 'SUBSCRIBED' && !host) kirim({ k: 'siap' }); });
}
const kirim = o => room?.ch.send({ type: 'broadcast', event: 'm', payload: o });
function ajak(nama) {
  if (rank() < 10) return online('Online butuh Lv 10 (kamu Lv ' + rank() + ').');
  const id = Math.random().toString(36).slice(2, 10);
  buka(id, pilih.mode, pilih.level, true, nama);
  lobby.send({ type: 'broadcast', event: 'ajak', payload: { ke: nama, dari: aku.name, room: id, mode: pilih.mode, level: pilih.level } });
  show(`<h3>Menunggu ${nama}…</h3>` + btn('Batal', 'home()'));
}
function terima(id, mode, level, dari) { buka(id, mode, level, false, dari); show('<h3>Menghubungkan…</h3>' + btn('Batal', 'home()')); }
function mulai() {
  start(room.level); room.mulai = true; G.online = room.mode; G.tamu = room.mode === 'duo' && !room.host; room.terlihat = Date.now();
  toast(room.mode === 'vs' ? 'VS ' + room.lawan : 'Main bersama ' + room.lawan); hud();
}
function akhiri(menang, alasan) {
  if (!G || G.over) return;
  G.over = true;
  if (menang) { S.gem += 30; S.xp += 50; }
  save(); show(`<h2>${menang ? 'MENANG!' : 'KALAH'}</h2><p>${alasan}${menang ? ' · +30◆' : ''}</p>` + btn('Beranda', 'home()'));
}
function terimaPesan(m) {
  if (!room) return;
  room.terlihat = Date.now();
  if (m.k === 'siap' && room.host && !room.mulai) { kirim({ k: 'mulai' }); return mulai(); }
  if (m.k === 'mulai' && !room.mulai) return mulai();
  if (!G || !room.mulai) return;
  if (m.k === 'keluar') return akhiri(room.mode === 'vs', room.lawan + ' keluar');
  if (room.mode === 'vs') {
    if (m.k === 'status') room.status = `${room.lawan}: ❤${+m.lives} gel.${+m.wave}`;
    if (m.k === 'serang') { for (let i = 0; i < 3; i++) spawn(1); toast(room.lawan + ' mengirim pasukan!'); }
    if (m.k === 'akhir') akhiri(!m.win, m.win ? room.lawan + ' menamatkan level' : room.lawan + ' tumbang');
    return;
  }
  if (room.host) { // perintah dari tamu
    if (m.k === 'pasang') {
      const h = HEROES[m.h]; if (!h) return;
      const x = m.cx * 40 + 20, y = m.cy * 40 + 20, price = TOWERS[h.c][1];
      if (m.cy < 1 || m.cy > 7 || onPath(m.cx, m.cy) || G.gold < price || G.towers.some(t => t.x === x && t.y === y)) return;
      G.gold -= price; G.towers.push({ type: h.c, h: h.id, x, y, lv: 1, cool: 0, mode: 0, spent: price });
    }
    const t = G.towers.find(t => t.x === m.x && t.y === m.y);
    if (m.k === 'upgrade' && t && t.lv < 3 && G.gold >= cost(t)) { G.gold -= cost(t); t.spent += cost(t); t.lv++; }
    if (m.k === 'jual' && t) { G.gold += Math.floor(t.spent * .7); G.towers = G.towers.filter(o => o !== t); if (sel === t) { sel = null; hud(); } }
    if (m.k === 'gelombang') wave();
    if (m.k === 'skill' && [0, 1, 2].includes(m.i)) skill(m.i);
  } else {
    if (m.k === 'foto') { Object.assign(G, m.g); if (sel) { sel = G.towers.find(t => t.x === sel.x && t.y === sel.y) || null; } }
    if (m.k === 'akhir') akhiri(m.win, m.win ? 'Kalian berhasil' : 'Benteng runtuh');
  }
}
function serang() { if (G && !G.over && G.gold >= 100) { G.gold -= 100; kirim({ k: 'serang' }); toast('Pasukan terkirim'); } else toast('Butuh 100 koin'); }

// kait ke permainan
const updOn = update;
update = function (dt) {
  if (!G?.online) return updOn(dt);
  G.pause = false; G.speed = 1;
  if (!G.tamu) updOn(dt);
};
setInterval(() => {
  if (!room?.mulai || !G || G.over) return;
  if (Date.now() - room.terlihat > 15000) return akhiri(true, 'Koneksi lawan terputus');
  if (room.mode === 'vs') kirim({ k: 'status', lives: G.lives, wave: G.wave });
  else if (!room.host) kirim({ k: 'hai' });
}, 1000);
setInterval(() => {
  if (room?.mulai && room.mode === 'duo' && room.host && G && !G.over) kirim({ k: 'foto', g: { gold: G.gold, lives: G.lives, wave: G.wave, wait: G.wait, queue: G.queue, cd: G.cd, foes: G.foes, towers: G.towers.map(({ aim, ...t }) => t) } });
}, 250);
const endOn = end;
end = function (win) {
  if (!G.online) return endOn(win);
  kirim({ k: 'akhir', win });
  akhiri(win, win ? 'Level selesai' : 'Benteng runtuh');
};
const waveOn = wave; wave = function () { if (G?.tamu) return kirim({ k: 'gelombang' }); waveOn(); };
const skillOn = skill; skill = function (i) { if (G?.tamu) return kirim({ k: 'skill', i }); skillOn(i); };
const upOn = upgrade; upgrade = function () { if (G?.tamu) return kirim({ k: 'upgrade', x: sel.x, y: sel.y }); upOn(); };
const sellOn = sell; sell = function () { if (G?.tamu) { kirim({ k: 'jual', x: sel.x, y: sel.y }); sel = null; return hud(); } sellOn(); };
const klik = cv.onpointerdown;
cv.onpointerdown = e => {
  if (!G?.tamu) return klik(e);
  const [cx, cy] = cell(e), t = G.towers.find(o => o.x === cx * 40 + 20 && o.y === cy * 40 + 20);
  if (t || pickT === null) { sel = t || null; if (t) pickT = null; return hud(); }
  kirim({ k: 'pasang', h: S.team[pickT], cx, cy });
};
const hudOn = hud;
hud = function () { hudOn(); if (G?.online === 'vs') ui.insertAdjacentHTML('beforeend', `<div class="bar" style="left:3px;top:28px">${btn('⚔ Kirim 100', 'serang()')}</div>`); };
const jedaOn = jeda;
jeda = function () { if (!G.online) return jedaOn(); show('<h3>Pertandingan online tidak bisa dijeda</h3>' + btn('Lanjut', 'tutup()', 'go') + btn('Keluar', 'home()')); };
quit = jeda;
const homeOn = home;
home = function () {
  if (room) { if (room.mulai) kirim({ k: 'keluar' }); const ch = room.ch; room = null; setTimeout(() => sb.removeChannel(ch), 300); }
  homeOn();
  ui.insertAdjacentHTML('beforeend', `<div class="row" style="position:absolute;right:6px;top:34px;margin:0">${btn(aku ? '👤 ' + aku.name : '👤 Masuk', 'akun()')}${btn('👥 Online', 'online()', 'go')}</div>`);
};

// ----- hiasan map (digambar dari kode, sekali per petak) -----
const hiasan = {};
function petak(tema, v) {
  const key = tema + '-' + v; if (hiasan[key]) return hiasan[key];
  const c = document.createElement('canvas'); c.width = c.height = 20; const x = c.getContext('2d');
  const R = (col, a, b, w, h) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
  const daun = [['#2f7a3a','#48a04a'], ['#6a8a30','#8aaa40'], ['#5a8a9a','#e8f4ff'], ['#2a7a8a','#60e0e0'], ['#8a2a10','#ff7a20']][tema];
  R('#0003', 4, 16, 13, 3);
  if (v === 0) { R('#6a4424', 8, 11, 4, 7); R(daun[0], 3, 4, 14, 9); R(daun[0], 6, 1, 8, 4); R(daun[1], 5, 3, 7, 4); }
  if (v === 1) { R('#5c5c6a', 4, 10, 12, 7); R('#8a8a9a', 6, 8, 8, 5); R('#b8b8c8', 7, 9, 3, 2); }
  if (v === 2) { for (const [a, b, col] of [[4,6,'#ff6a8a'], [12,9,'#ffe060'], [7,13,'#fff']]) { R(daun[0], a + 1, b + 2, 1, 3); R(col, a, b, 3, 3); } }
  if (v === 3) { R(['#3a8ad8','#48a8b8','#a8d8f8','#40c0d0','#ff6a10'][tema], 2, 6, 16, 11); R('#fff6', 5, 8, 6, 1); R('#fff6', 9, 13, 5, 1); }
  if (v === 4) { R(daun[0], 3, 10, 14, 7); R(daun[1], 5, 7, 6, 5); R(daun[1], 11, 9, 4, 4); }
  return hiasan[key] = c;
}
window.hias = () => {
  if (!G) return;
  g.imageSmoothingEnabled = false;
  const tema = THEMES.indexOf(G.theme);
  for (let x = 0; x < 16; x++) for (let y = 1; y < 8; y++) {
    const n = (x * 37 + y * 91 + G.level * 13 + x * y * 7) % 17;
    if (n < 5 && !onPath(x, y) && !G.towers.some(t => t.x === x * 40 + 20 && t.y === y * 40 + 20)) g.drawImage(petak(tema, n), x * 40, y * 40, 40, 40);
  }
};

home();
if (sb) sb.auth.getSession().then(({ data }) => data.session ? muat(data.session.user) : akun());
