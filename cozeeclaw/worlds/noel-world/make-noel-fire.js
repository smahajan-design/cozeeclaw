/* Makes Noel's fireplace sound (fire.m4a): a low steady roar with crackles and the odd louder pop.
   Nothing is recorded: it is shaped hiss, made here. The end is blended into the start, so it loops without a seam.
   Run:  node make-noel-fire.js   (needs ffmpeg to level it and write the .m4a) */
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const SR = 44100, LEN = 36, X = 3, N = (LEN + X) * SR;
let seed = 5; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
/* when each crackle happens, how loud, how long, how bright: the same for both ears, so each sits in one place */
const pops = []; for (let t = 0; t < LEN + X; ) { t += -Math.log(1 - rnd()) / 11; const big = rnd() < .09; pops.push({ at: t, vol: (big ? .5 + rnd() * .5 : Math.pow(rnd(), 2.5) * .32 + .02), tau: big ? .006 + rnd() * .012 : .0012 + rnd() * .004, f: 900 + rnd() * rnd() * 5200, pan: rnd() * .7 + .15 }); }
function side(right) { const b = new Float64Array(N); let brown = 0, lp = 0, hpPrev = 0, slow = 0;
  for (let i = 0; i < N; i++) { const w = rnd() * 2 - 1, t = i / SR; brown = (brown + w * .02) * .998; lp += (brown - lp) * .04; slow += ((rnd() * 2 - 1) - slow) * .00004;
    const hiss = w - hpPrev; hpPrev = w; b[i] = lp * 2.4 * (1 + .25 * Math.sin(t * .9 + (right ? 1 : 0)) + slow * 14) + hiss * .006 * (1 + .5 * Math.sin(t * 2.3)); }
  pops.forEach(p => { const n0 = Math.floor(p.at * SR), n = Math.min(N - n0, Math.floor(p.tau * 9 * SR)), g = p.vol * (right ? p.pan : 1 - p.pan) * 1.6, r = .86, c = 2 * r * Math.cos(2 * Math.PI * p.f / SR); let y1 = 0, y2 = 0;
    for (let i = 0; i < n; i++) { const x = (rnd() * 2 - 1) * Math.exp(-i / SR / p.tau), y = x + c * y1 - r * r * y2; y2 = y1; y1 = y; b[n0 + i] += y * g * .22; } });
  const out = new Float64Array(LEN * SR); for (let i = 0; i < out.length; i++) out[i] = b[i]; for (let i = 0; i < X * SR; i++) { const k = i / (X * SR); out[i] = b[i] * Math.sin(k * Math.PI / 2) + b[LEN * SR + i] * Math.cos(k * Math.PI / 2); } return out; }
const Lc = side(false), Rc = side(true); let peak = 0; for (let i = 0; i < Lc.length; i++) peak = Math.max(peak, Math.abs(Lc[i]), Math.abs(Rc[i]));
const n = Lc.length, pcm = Buffer.alloc(44 + n * 4); pcm.write('RIFF', 0); pcm.writeUInt32LE(36 + n * 4, 4); pcm.write('WAVEfmt ', 8); pcm.writeUInt32LE(16, 16); pcm.writeUInt16LE(1, 20); pcm.writeUInt16LE(2, 22); pcm.writeUInt32LE(SR, 24); pcm.writeUInt32LE(SR * 4, 28); pcm.writeUInt16LE(4, 32); pcm.writeUInt16LE(16, 34); pcm.write('data', 36); pcm.writeUInt32LE(n * 4, 40);
for (let i = 0; i < n; i++) { pcm.writeInt16LE(Math.round(Lc[i] / peak * 30000), 44 + i * 4); pcm.writeInt16LE(Math.round(Rc[i] / peak * 30000), 46 + i * 4); }
const wav = path.join(__dirname, 'fire.wav'); fs.writeFileSync(wav, pcm);
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', wav, '-af', 'highpass=f=45,volume=-9dB', '-ar', '44100', '-c:a', 'aac', '-b:a', '128k', path.join(__dirname, 'fire.m4a')]); fs.unlinkSync(wav); console.log('fire.m4a', LEN + 's');
