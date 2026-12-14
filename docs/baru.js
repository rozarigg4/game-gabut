// ===== bentuk unik, event 7 Dosa & 4 Penunggang, saga, redeem, UI PC/HP =====
RARITY.push(['Event', '#ff2a4d', 0, 4.5]); SUPPORT.push(.12);
// nama, julukan, iblis/lambang, kelas menara, warna, kisah
const DOSA = [
  ['Pride','Kesombongan','Lucifer',5,'#e8d8ff','Ia yang paling terang di antara semua, sampai yakin tak ada yang pantas berdiri di atasnya.'],
  ['Greed','Keserakahan','Mammon',7,'#e0b020','Setiap koin yang dilihatnya harus menjadi miliknya, bahkan koin yang belum dicetak.'],
  ['Lust','Hawa Nafsu','Asmodeus',6,'#ff4f9a','Ia memikat siapa saja dengan janji kesenangan, lalu lupa apa yang sebenarnya ia cari.'],
  ['Envy','Iri Hati','Leviathan',3,'#2fbf8a','Dari dasar laut ia menatap kebahagiaan orang lain dan ingin menenggelamkannya.'],
  ['Gluttony','Kerakusan','Beelzebub',2,'#8a9a30','Laparnya tak pernah selesai; semakin banyak ia telan, semakin kosong rasanya.'],
  ['Wrath','Amarah','Satan',4,'#d82a20','Satu dendam lama membuatnya membakar apa pun yang berada di dekatnya.'],
  ['Sloth','Kemalasan','Belphegor',1,'#7a8ac8','Ia tidur ketika dunia memanggil, dan bermimpi tentang hari yang tak pernah ia mulai.']];
const KUDA = [
  ['Conquest','Penaklukan','Kuda Putih',0,'#f0f0f8','Penunggang pertama datang membawa busur dan mahkota; negeri demi negeri tunduk di hadapannya.'],
  ['War','Peperangan','Kuda Merah',6,'#d8302a','Di belakang sang penakluk, pedang besarnya membuat saudara melawan saudara.'],
  ['Famine','Kelaparan','Kuda Hitam',7,'#2a2a34','Ketika ladang hangus oleh perang, ia datang membawa timbangan dan lumbung yang kosong.'],
  ['Death','Kematian','Kuda Pucat',3,'#a8c8a0','Penunggang terakhir berjalan tanpa tergesa. Di belakangnya terbuka gerbang Alam Maut.']];
const SPESIAL = [...DOSA, ...KUDA].map((d, i) => ({ id: 160 + i, c: d[3], v: 100 + i, r: 5, name: d[0], sp: i, d }));
HEROES.push(...SPESIAL);

// ----- sprite 24x24 dengan bentuk tubuh berbeda -----
function makeArt(id) {
  const h = HEROES[id], cv = document.createElement('canvas'); cv.width = cv.height = 24;
  const x = cv.getContext('2d'), px = {};
  let seed = id * 7919 + 13; const rn = n => (seed = (seed * 16807) % 2147483647) % n;
  const R = (a, b, w, d, c) => { for (let i = a; i < a + w; i++) for (let j = b; j < b + d; j++) if (i >= 0 && i < 24 && j >= 0 && j < 24) px[i + ',' + j] = c; };
  const E = (cx, cy, rx, ry, c) => { for (let i = 0; i < 24; i++) for (let j = 0; j < 24; j++) if (((i + .5 - cx) / rx) ** 2 + ((j + .5 - cy) / ry) ** 2 <= 1) px[i + ',' + j] = c; };
  const eyes = (a, b, gap = 4, c = '#14101f') => { for (const e of [a, a + gap]) { R(e, b, 2, 2, '#fff'); R(e + 1, b + 1, 1, 1, c); } };
  const hue = (id * 137) % 360, A = `hsl(${hue},62%,52%)`, B = `hsl(${(hue + 40) % 360},55%,32%)`, L = `hsl(${hue},70%,75%)`;
  const skin = ['#f4c29b', '#c98a5e', '#8a5a40', '#ffe0c4', '#a8d0a0'][rn(5)];
  const w = 3 + rn(3), t = rn(3);
  if (h.sp !== undefined && h.sp >= 7) { // penunggang kuda
    const k = h.d[4], m = h.sp === 9 ? '#77778a' : '#3a2a2a';
    E(11, 16, 8, 4, k); R(16, 9, 4, 7, k); R(18, 8, 5, 4, k); R(16, 8, 2, 6, m); R(21, 9, 1, 1, '#f33'); R(2, 13, 2, 8, m);
    for (const l of [5, 8, 14, 17]) R(l, 18, 2, 5, k);
    R(8, 8, 6, 6, B); R(8, 3, 6, 5, h.sp === 10 ? '#e8e8d8' : skin); eyes(9, 4, 3, '#900'); R(7, 2, 8, 2, ['#ffd45e', '#8a1010', '#222', '#334a33'][h.sp - 7]);
    if (h.sp === 7) { R(9, 0, 1, 2, '#ffd45e'); R(12, 0, 1, 2, '#ffd45e'); R(16, 2, 1, 9, '#a67c3a'); }
    if (h.sp === 8) { R(3, 1, 2, 11, '#dde'); R(2, 11, 4, 1, '#852'); }
    if (h.sp === 9) { R(2, 6, 7, 1, '#ffd45e'); R(1, 8, 3, 1, '#ffd45e'); R(7, 8, 3, 1, '#ffd45e'); }
    if (h.sp === 10) { R(3, 2, 1, 14, '#754'); R(3, 1, 6, 2, '#cdd'); }
  } else if (h.sp !== undefined) { // tujuh dosa
    const k = h.d[4];
    if (h.sp === 0) { E(4, 10, 4, 8, '#fff'); E(20, 10, 4, 8, '#fff'); R(9, 10, 6, 11, k); E(12, 7, 4, 4, '#ffe0c4'); eyes(9, 6, 4, '#c90'); R(8, 2, 8, 1, '#ffd45e'); R(8, 0, 1, 3, '#ffd45e'); R(11, 0, 2, 3, '#ffd45e'); R(15, 0, 1, 3, '#ffd45e'); R(11, 12, 2, 8, '#ffd45e'); }
    if (h.sp === 1) { E(10, 16, 8, 7, '#5a2a6a'); E(10, 8, 5, 5, '#a8d0a0'); eyes(7, 6, 4, '#c90'); R(5, 2, 10, 2, k); E(19, 17, 4, 5, '#a07830'); R(18, 15, 2, 4, '#ffd45e'); R(8, 11, 5, 1, '#fff'); }
    if (h.sp === 2) { R(9, 9, 6, 6, k); for (let i = 0; i < 8; i++) R(8 - (i >> 1), 15 + i, 8 + (i & ~1), 1, '#8a1050'); E(12, 6, 4, 4, '#f4c29b'); eyes(9, 5, 4, '#d06'); R(5, 4, 3, 12, '#4a1030'); R(16, 4, 3, 12, '#4a1030'); R(7, 0, 2, 4, k); R(15, 0, 2, 4, k); R(19, 8, 2, 2, '#f36'); R(22, 8, 2, 2, '#f36'); R(20, 9, 3, 3, '#f36'); }
    if (h.sp === 3) { E(9, 19, 8, 4, k); E(17, 15, 4, 6, k); E(12, 10, 4, 6, k); E(10, 6, 6, 4, k); eyes(7, 4, 5, '#ff0'); for (let i = 0; i < 5; i++) R(14 + i, 3 + i * 3, 2, 2, '#ffd45e'); R(5, 8, 7, 1, '#fff'); R(6, 20, 8, 2, '#c8f0c0'); }
    if (h.sp === 4) { E(4, 7, 4, 6, '#cdeeff'); E(20, 7, 4, 6, '#cdeeff'); E(12, 17, 8, 6, k); E(12, 8, 6, 5, '#3a3a20'); E(8, 7, 3, 3, '#f33'); E(16, 7, 3, 3, '#f33'); R(8, 15, 8, 3, '#300'); R(9, 15, 1, 1, '#fff'); R(14, 15, 1, 1, '#fff'); R(5, 0, 1, 4, '#333'); R(18, 0, 1, 4, '#333'); }
    if (h.sp === 5) { R(5, 9, 14, 9, k); R(1, 9, 4, 10, '#8a1010'); R(19, 9, 4, 10, '#8a1010'); R(6, 18, 4, 6, '#3a0a0a'); R(14, 18, 4, 6, '#3a0a0a'); R(8, 3, 8, 7, k); eyes(9, 5, 4, '#ff0'); R(5, 0, 2, 6, '#eee'); R(17, 0, 2, 6, '#eee'); R(10, 8, 4, 1, '#300'); R(10, 12, 4, 4, '#ff8a20'); }
    if (h.sp === 6) { E(12, 19, 11, 4, '#e8e8ff'); E(14, 15, 8, 4, k); E(7, 11, 5, 5, '#d8c0c8'); R(4, 11, 2, 1, '#14101f'); R(8, 11, 2, 1, '#14101f'); R(2, 5, 9, 3, '#3a3a8a'); R(8, 3, 6, 3, '#3a3a8a'); R(15, 6, 4, 1, '#fff'); R(17, 7, 1, 1, '#fff'); R(15, 8, 4, 1, '#fff'); R(20, 1, 3, 1, '#fff'); R(21, 2, 1, 1, '#fff'); R(20, 3, 3, 1, '#fff'); }
  } else {
    const type = (id + (id / 14 | 0) * 3) % 14;
    if (type === 0) { R(12 - w, 11, w * 2, 7, A); R(12 - w, 18, 2, 5, B); R(10 + w, 18, 2, 5, B); R(10 - w, 11, 2, 6 + t, skin); E(12, 7, 4 + t / 2, 4, skin); R(7, 2, 10, 2 + t, B); eyes(9, 6); }
    if (type === 1) { E(12, 15, 7 + t, 6, A); E(12, 8, 5, 4, skin); R(7, 20, 4, 3, B); R(13, 20, 4, 3, B); R(10, 14, 4 + t, 4, L); eyes(9, 7); R(8, 3, 8, 2, B); }
    if (type === 2) { R(10, 9, 4 + t, 8, A); R(9, 17, 2, 7, B); R(14, 17, 2, 7, B); R(6, 10, 4, 1, skin); R(6, 10, 1, 8, skin); E(12, 5, 3 + t / 2, 4, skin); R(9, 0, 6, 2, A); eyes(10, 4, 3); }
    if (type === 3) { for (let i = 0; i < 13; i++) R(10 - (i >> 1), 10 + i, 4 + (i & ~1), 1, i % (3 + t) ? A : B); E(12, 8, 5, 5, B); E(12, 9, 3, 3, '#14101f'); R(10, 8, 1, 2, L); R(13, 8, 1, 2, L); R(11, 0 + t, 2, 4 - t, B); }
    if (type === 4) { E(11, 15, 8, 4 + t / 2, A); for (const l of [4, 7, 13, 16]) R(l, 18, 2, 5, B); E(17, 9, 5, 4 + t / 2, A); R(13, 3, 2, 4, B); R(19, 3, 2, 4, B); R(1, 8 + t, 2, 7, B); eyes(15, 8, 4); R(19, 12, 3, 1, '#fff'); }
    if (type === 5) { E(12, 16, 9, 6 + t, A); E(9, 13, 3, 2, L); for (let i = 0; i < 2 + t; i++) E(7 + i * 4, 9 - rn(3), 2, 3, A); eyes(8, 14, 6); R(10, 18, 4, 1 + t % 2, B); }
    if (type === 6) { E(4, 10 + t, 4, 5, L); E(20, 10 + t, 4, 5, L); E(12, 15, 4, 5, A); E(12, 8, 4, 4, A); R(10, 20, 1, 3, B); R(13, 20, 1, 3, B); R(8, 2, 2, 4 + t, B); R(14, 2, 2, 4 + t, B); eyes(9, 7); }
    if (type === 7) { R(6, 10, 12, 8, '#9aa4b8'); R(8, 2 + t, 8, 7 - t, '#c4ccdc'); R(9, 4 + t, 6, 2, A); R(2, 10, 4, 4 + t, '#667'); R(18, 10, 4, 4 + t, '#667'); R(7, 18, 3, 5, '#556'); R(14, 18, 3, 5, '#556'); R(10, 12, 4, 4, A); R(11, 0, 1, 3, '#f55'); }
    if (type === 8) { E(12, 10, 6 + t, 7, L); for (let i = 0; i < 4; i++) R(6 + i * 3 + rn(2), 14, 2, 5 + rn(5), L); eyes(8, 8, 6, A); R(11, 13, 2, 2, '#14101f'); R(2, 4 + t, 2, 2, A); R(20, 2 + t, 2, 2, A); }
    if (type === 9) { E(11, 20, 9, 3, A); E(15, 16, 4, 4, A); E(11, 12, 3, 5, A); E(11, 7, 5 + t, 4, A); for (let i = 4; i < 20; i += 4) R(i, 20, 2, 2, B); eyes(8, 6, 4); R(11, 11, 1, 3, '#f36'); R(8, 2, 6, 2 + t % 2, B); }
    if (type === 10) { for (let i = 0; i < 4; i++) { R(2 + i, 9 + i * 3, 6, 1, B); R(16 - i, 9 + i * 3, 6, 1, B); R(2 + i, 9 + i * 3, 1, 4, B); R(21 - i, 9 + i * 3, 1, 4, B); } E(12, 13, 5 + t, 5, A); eyes(9, 11); R(10, 7 - t, 4, 2 + t, L); }
    if (type === 11) { R(9, 12, 6, 9 + t, '#f0e0c0'); E(12, 8, 9, 5 + t / 2, A); for (let i = 0; i < 4; i++) E(6 + i * 4, 6 + rn(3), 1.5, 1.5, '#fff'); eyes(9, 14); R(6, 21, 4, 2, B); R(14, 21, 4, 2, B); }
    if (type === 12) { E(11, 14, 6, 6 + t / 2, A); E(15, 8, 4, 4, A); R(18, 9, 5, 2 + t % 2, '#ffb020'); eyes(13, 6, 3); E(8, 14, 3, 4, B); R(9, 20, 1, 4, '#ffb020'); R(13, 20, 1, 4, '#ffb020'); R(1, 9 + t, 5, 3, B); R(13, 2, 2, 3, L); }
    if (type === 13) { R(9, 10, 6, 11, '#7a5030'); R(5, 11 + t, 4, 2, '#7a5030'); R(15, 13 - t, 4, 2, '#7a5030'); R(6, 21, 12, 2, '#5a3820'); for (let i = 0; i < 3 + t; i++) E(5 + rn(14), 4 + rn(4), 4, 3, A); E(12, 6, 5, 4, A); eyes(9, 14); }
    // senjata sesuai jenis menara
    const c = h.c, y = 9 + rn(4);
    if (c === 0) { R(21, y - 4, 1, 10, '#a67c3a'); R(20, y - 5, 1, 2, '#a67c3a'); R(20, y + 5, 1, 2, '#a67c3a'); }
    if (c === 1) { R(21, y, 1, 9, '#8ac'); R(20, y - 3, 3, 3, '#cff'); }
    if (c === 2) { E(20, y + 6, 3, 3, '#222'); R(21, y + 1, 1, 2, '#f80'); }
    if (c === 3) { R(19, y + 3, 4, 5, '#7bd83a'); R(20, y + 1, 2, 2, '#ddd'); }
    if (c === 4) { R(21, y - 2, 2, 3, '#fe4'); R(20, y + 1, 2, 3, '#fe4'); R(21, y + 4, 2, 4, '#fe4'); }
    if (c === 5) { R(15, y + 5, 9, 2, '#444'); R(17, y + 3, 4, 2, '#888'); }
    if (c === 6) { R(19, y + 3, 4, 3, '#666'); R(21, y - 1, 3, 4, '#f80'); R(22, y - 2, 1, 2, '#fe4'); }
    if (c === 7) { E(20, y + 6, 3.5, 4, '#c9a227'); R(19, y + 1, 2, 2, '#852'); }
  }
  // garis tepi otomatis
  for (let i = 0; i < 24; i++) for (let j = 0; j < 24; j++) {
    const c = px[i + ',' + j] || ([[1,0],[-1,0],[0,1],[0,-1]].some(([a, b]) => px[(i + a) + ',' + (j + b)]) && '#14101f');
    if (c) { x.fillStyle = c; x.fillRect(i, j, 1, 1); }
  }
  return cv;
}
heroImg = id => heroCache[id] ||= makeArt(id);

// ----- saga: 2 babak event + 64 kelompok bersambung -----
GROUPS.length = 0;
const SIZE = [3, 3, 3, 3, 2, 2, 2, 2];
TOWERS.forEach((t, c) => {
  const list = HEROES.filter(h => h.c === c && h.r < 5).sort((a, b) => a.r - b.r);
  SIZE.forEach((n, k) => GROUPS.push({ id: GROUPS.length, c, name: AWAL[k] + ' ' + t[0] + ' ' + UJUNG[c % 5], members: Array.from({ length: n }, (_, j) => list[k + j * 8]).filter(Boolean).map(h => h.id) }));
});
GROUPS.push({ id: 64, event: 'dosa', name: 'Seven Deadly Sins', members: SPESIAL.slice(0, 7).map(h => h.id) },
  { id: 65, event: 'kuda', name: 'Four Horsemen of the Apocalypse', members: SPESIAL.slice(7).map(h => h.id) });
S.claim2 ||= [];
const LOKASI = ['Hutan Pemanah','Puncak Beku','Bengkel Peledak','Rawa Racun','Menara Petir','Lembah Sunyi','Kawah Api','Kota Pasar'];
const UJIAN = ['menerima tugas pertama menjaga gerbang','menemukan jejak pasukan bayangan','kehilangan bekal di tengah jalan','berselisih soal jalan mana yang dipilih','menyelamatkan warga yang terjebak','menemukan segel yang retak','bertahan semalaman tanpa bantuan','menutup celah terakhir sebelum fajar'];
function isiKisah(k) {
  if (k.event) return k.members.map(i => `<p><b style="color:#ff6a80">${HEROES[i].name}</b> (${HEROES[i].d[1]} · ${HEROES[i].d[2]}). ${HEROES[i].d[5]}</p>`).join('') +
    `<p>${k.event === 'dosa' ? 'Ketika ketujuhnya bangkit bersamaan, segel dunia retak. Dari retakan itu terdengar derap empat kuda.' : 'Retakan yang dibuat Tujuh Dosa memanggil mereka. Seluruh penjaga Benteng Piksel kini harus berdiri bersama.'}</p>`;
  const n = k.members.map(i => HEROES[i].name), arc = k.id >> 3, step = k.id % 8, lanjut = GROUPS[k.id + 1];
  return `<p>${step ? `Melanjutkan jejak ${GROUPS[k.id - 1].name},` : k.id ? `Setelah perjuangan di ${LOKASI[arc - 1]} selesai,` : 'Saat segel dunia pertama kali bergetar,'} ${n.join(' dan ')} ${UJIAN[step]} di ${LOKASI[arc]}.</p>
  <p>${n[0]} yang sering diremehkan justru memimpin langkah pertama, sementara ${n[n.length - 1]} menjaga punggungnya.</p>
  <p>Sebelum pergi, mereka menyalakan suar untuk ${lanjut.event ? 'memperingatkan dunia: Tujuh Dosa telah bangun' : lanjut.name}.</p>`;
}
groups = function (p = 0) {
  const pages = Math.ceil(GROUPS.length / 8);
  show(`<h3>Saga Benteng · ${GROUPS.length} kelompok</h3><small>Semua anggota di tim: +20% · kelompok event: 3 anggota +25%</small>` +
    GROUPS.slice(p * 8, p * 8 + 8).map(k => `<div class="p card"><b>${k.event ? '🔥 ' : 'Bagian ' + (k.id + 1) + ' · '}${k.name}</b><div>${k.members.map(gpic).join('')}</div>${btn('📖 Kisah', `groupStory(${k.id})`)} ${btn('Pakai tim', `useGroup(${k.id})`)}</div>`).join('') +
    `<div class="row">${p ? btn('◀', `groups(${p - 1})`) : ''} ${p + 1}/${pages} ${p < pages - 1 ? btn('▶', `groups(${p + 1})`) : ''} ${btn('🔥 Kelompok event', `groups(${pages - 1})`)}</div>` + btn('Tutup', 'tutup()'));
  modal.scrollTop = 0;
};
groupStory = function (n) {
  const k = GROUPS[n], full = k.members.every(i => S.own[i]);
  show(`<h3>${k.name}</h3><div>${k.members.map(gpic).join('')}</div>${isiKisah(k)}
  ${k.members.map(i => `<div style="color:${RARITY[HEROES[i].r][1]}">${HEROES[i].name} · ${RARITY[HEROES[i].r][0]} · peluang ${HEROES[i].r === 5 ? (.5 / (k.members.length)).toFixed(3) + '% (event)' : chance(i)} ${S.own[i] ? '✔' : ''}</div>`).join('')}
  <div class="row">${full && !S.claim2.includes(n) ? btn('Klaim 20◆', `claim(${n})`, 'go') : ''}${n ? btn('◀ Sebelumnya', `groupStory(${n - 1})`) : ''}${n < GROUPS.length - 1 ? btn('Selanjutnya ▶', `groupStory(${n + 1})`) : ''}${btn('Daftar', `groups(${n >> 3})`)}${btn('Tutup', 'tutup()')}</div>`);
  modal.scrollTop = 0;
};
claim = function (n) { if (!S.claim2.includes(n)) { S.claim2.push(n); S.gem += 20; save(); home(); groupStory(n); } };
story = function (id) {
  const h = HEROES[id], k = GROUPS.find(k => k.members.includes(id));
  show(`${pic(id, 96)}<h3>${h.name}</h3><p style="color:${RARITY[h.r][1]}">${RARITY[h.r][0]} · ${TOWERS[h.c][0]} · ${powerOf(id).name}</p><p>${h.sp !== undefined ? h.d[5] : `${NAMA[h.v]} dulunya ${ASAL[h.v]}. Kini ia berjuang bersama ${k.name}.`}</p>` + btn('Baca kisah kelompok', `groupStory(${k.id})`) + btn('Tutup', 'tutup()'));
};

// ----- spin bergambar dan event 0.5% -----
const BANNER = { biasa: ['Spin Biasa', '#2b3157', [14, 34, 55, 77, 99]], dosa: ['EVENT: 7 Deadly Sins', '#5a1030', SPESIAL.slice(0, 7).map(h => h.id)], kuda: ['EVENT: Four Horsemen', '#20352a', SPESIAL.slice(7).map(h => h.id)] };
function dapat(h) { const baru = !S.own[h.id]; S.own[h.id] = (S.own[h.id] || 0) + 1; if (baru && S.team.length < 8) S.team.push(h.id); return { h, baru }; }
spin = function (n = 0, b = 'biasa') {
  const price = n === 10 ? 90 : 10 * n;
  let out = '';
  if (n && S.gem >= price) {
    S.gem -= price;
    for (let i = 0; i < n; i++) {
      let res;
      if (b !== 'biasa' && Math.random() < .005) { const list = BANNER[b][2]; res = dapat(HEROES[list[Math.floor(Math.random() * list.length)]]); S.spins++; toast('EVENT! ' + res.h.name); beep(1500, .8); }
      else res = roll();
      out += `<span class="pop" style="animation-delay:${i * .08}s">${card(res.h.id, RARITY[res.h.r][0] + (res.baru ? ' · BARU' : ' · +1'), `story(${res.h.id})`)}</span>`;
    }
    save(); home();
  } else if (n) out = '<p>Permata kurang. Menangkan level, ambil misi, atau pakai kode redeem.</p>';
  show(`<div class="row">${Object.keys(BANNER).map(k => btn(BANNER[k][0], `spin(0,'${k}')`, k === b ? 'on' : '')).join('')}</div>
  <div class="banner" style="background:linear-gradient(135deg,${BANNER[b][1]},#0d0f1a)"><h3>${BANNER[b][0]}</h3>${BANNER[b][2].map(i => pic(i, b === 'biasa' ? 56 : 62)).join('')}
  <br><small>${b === 'biasa' ? RARITY.slice(0, 5).map(r => r[0] + ' ' + r[2] + '%').join(' · ') : 'Peluang karakter event 0,5% per spin · sisanya karakter biasa'}</small></div>
  <b>${S.gem}◆</b><div class="row">${btn('Spin 1x (10◆)', `spin(1,'${b}')`, 'go')}${btn('Spin 10x (90◆)', `spin(10,'${b}')`, 'go')}</div><div class="row">${out}</div>${btn('Tutup', 'tutup()')}`);
};

// ----- kode redeem -----
const KODE = { BENTENG2026: 100, PIKSELKEREN: 100, LOPOKI: 150, TUJUHDOSA: 300, EMPATKUDA: 300, PEMANAHHEBAT: 50, RAJAKALAH: 75, GAMEGABUT: 200, SELAMATDATANG: 100, SPINGRATIS: 90 };
S.kode ||= [];
function redeem(msg = '') {
  show(`<h3>Kode Redeem</h3><input id="kd" maxlength="20" placeholder="Ketik kode"><div class="row">${btn('Tukar', 'tukar()', 'go')}</div><p>${msg}</p><small>${S.kode.length}/10 kode dipakai</small><br>` + btn('Tutup', 'tutup()'));
}
function tukar() {
  const k = $('kd').value.trim().toUpperCase();
  if (!Object.hasOwn(KODE, k)) return redeem('Kode tidak dikenal.');
  if (S.kode.includes(k)) return redeem('Kode sudah dipakai.');
  S.kode.push(k); S.gem += KODE[k]; save(); home(); beep(1000, .4); redeem('+' + KODE[k] + '◆ diterima!');
}

// ----- tampilan PC / HP -----
S.mode ||= 'auto';
const isHP = () => S.mode === 'hp' || (S.mode === 'auto' && matchMedia('(pointer:coarse)').matches);
function gantiMode() { S.mode = { auto: 'pc', pc: 'hp', hp: 'auto' }[S.mode]; save(); home(); }
document.head.insertAdjacentHTML('beforeend', `<style>
button{background:linear-gradient(#444c86,#232849);box-shadow:0 2px 6px #0008;border-color:#8f9be0}
button:hover{filter:brightness(1.25)}button.go{background:linear-gradient(#3fbf70,#1f6b40)}button.on{background:linear-gradient(#7a5ab8,#40306a)}
.p,#modal{background:linear-gradient(#1e2240f5,#121428f5);box-shadow:0 4px 18px #000a}
.card{position:static;margin:6px 0}.banner{border:2px solid #ffd45e;border-radius:10px;padding:6px;margin:6px}
input{font:bold 16px monospace;text-align:center;padding:6px;border-radius:6px}
.pop{display:inline-block;animation:pop .4s both}@keyframes pop{from{transform:scale(0) rotate(-20deg)}to{transform:none}}
.hp button{min-height:30px;font-size:13px}.hp .menu button{min-width:72px}.hp .kunci{display:none}
#putar{display:none;position:fixed;inset:0;background:#0d0f1a;z-index:9;align-items:center;justify-content:center;font-size:20px;text-align:center}
@media (orientation:portrait){body.hp #putar{display:flex}}
</style>`);
document.body.insertAdjacentHTML('beforeend', '<div id="putar">🔄<br>Putar HP ke mode lanskap</div>');
home = function () {
  G = null; modal.style.display = 'none'; bits = []; document.body.className = isHP() ? 'hp' : 'pc';
  const lv = rank();
  ui.innerHTML = `<div class="p" style="left:8px;top:8px;display:flex;gap:7px;cursor:pointer" onclick="profile()">${face(S.face, 36)}<div><b id="pname"></b><br>Lv ${lv} · ${stars()}★ · ${S.gem}◆</div></div>
  <div class="row" style="position:absolute;top:8px;right:8px;margin:0">${btn('Toko', 'shop()')}${btn('Hadiah', 'daily()')}${btn('Prestasi', 'achievements()')}${btn('Musuh', 'bestiary()')}${btn('Opsi', 'options()')}${btn(isHP() ? '📱 HP' : '🖥 PC', 'gantiMode()')}</div>
  <h1 style="position:absolute;width:100%;top:50px;text-align:center;font-size:38px;margin:0;color:#ffd45e;text-shadow:4px 4px #7a2038;pointer-events:none">BENTENG PIKSEL</h1>
  <div style="position:absolute;right:10px;bottom:78px;display:flex;flex-direction:column;gap:6px">${btn('▶ PLAY', `start(${S.max})`, 'go')}${btn('PILIH LEVEL', `levels(${Math.floor((S.max - 1) / 20)})`)}</div>
  <div class="row menu" style="position:absolute;left:4px;right:4px;bottom:6px">${btn('🎲 SPIN', 'spin()', 'go')}${btn('🛡 TIM', 'team()')}${btn('📚 CERITA', 'groups()')}${btn('📖 KARAKTER', 'stories()')}${btn('✨ LOPOKI', 'eventBook()')}${btn('🎯 MISI', 'misi()')}${btn('🎵 MUSIK', 'jukebox()')}${btn('🎁 REDEEM', 'redeem()')}${btn('∞ TANPA AKHIR', 'endless()')}</div>
  <div class="kunci" style="position:absolute;left:10px;bottom:82px;opacity:.8;pointer-events:none">Keyboard: 1-8 menara · Spasi gelombang · P jeda</div>`;
  $('pname').textContent = S.name;
};
const gambarLama = draw;
draw = function (now) {
  gambarLama(now);
  if (!G) SPESIAL.forEach((h, i) => g.drawImage(heroImg(h.id), 14 + i * 45 + (i > 6 ? 14 : 0), 150 + Math.sin(now / 300 + i) * 5, 48, 48));
};
home();
