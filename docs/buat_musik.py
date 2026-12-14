# Membuat 32 lagu chiptune asli (WAV, total sekitar 170 MB) di folder music/
import array, math, os, random, wave
RATE, DETIK = 22050, 60
os.makedirs('music', exist_ok=True)
for n in range(32):
    r = random.Random(n + 1)
    tempo = r.randint(96, 150)
    langkah = int(RATE * 60 / tempo / 2)
    skala = r.choice([[0,2,4,7,9], [0,3,5,7,10], [0,2,3,7,8]])
    dasar = 196 * 2 ** (r.randint(-3, 4) / 12)
    akor = [r.choice([0, 3, 5, 7]) for _ in range(4)]
    motif = [r.choice(skala + [None]) for _ in range(16)]
    loop = array.array('h')
    for i in range(128):
        a = akor[(i // 8) % 4]
        m = motif[i % 16] if i % 32 < 24 else r.choice(skala)
        fm = dasar * 2 * 2 ** ((m + a) / 12) if m is not None else 0
        fb = dasar / 2 * 2 ** (a / 12)
        for t in range(langkah):
            d = t / RATE
            env = max(0, 1 - t / langkah)
            lead = (1 if d * fm % 1 < .25 else -1) * env * 2600 if fm else 0
            bass = (abs(d * fb % 1 - .5) * 4 - 1) * 3600
            drum = (r.random() * 2 - 1) * 2200 * max(0, 1 - t / 900) if i % 2 else math.sin(d * 380) * 4000 * max(0, 1 - t / 1800)
            loop.append(int(bass + drum + lead * .9))
            loop.append(int(bass + drum + lead * .5))
    butuh = RATE * DETIK * 2
    data = (loop * (butuh // len(loop) + 1))[:butuh]
    with wave.open(f'music/lagu{n + 1:02}.wav', 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(RATE); w.writeframes(data.tobytes())
    print('jadi: lagu', n + 1)
print('Total MB:', round(sum(os.path.getsize('music/' + f) for f in os.listdir('music')) / 1e6, 1))
