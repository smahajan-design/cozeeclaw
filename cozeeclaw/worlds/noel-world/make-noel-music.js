/* Makes Noel's music: five old carols (all long in the public domain) played as soft, cosy cafe jazz:
   a mellow piano with the tune, quiet chords behind it, a walking double bass and brushes, all with a gentle swing.
   Nothing is recorded or borrowed: every note is made here from sine waves and a little hiss.
   Run:  node make-noel-music.js   (needs ffmpeg, which adds the room echo, levels the loudness and writes the .m4a files into music/) */
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const SR = 44100, OUT = path.join(__dirname, 'music'); fs.mkdirSync(OUT, { recursive: true });
const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const midi = n => { const m = /^([A-G])(#|b)?(\d)$/.exec(n); return 12 * (+m[3] + 1) + SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); };
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
/* each chord as jazz plays it: its root, and the notes of its seventh chord */
const CH = { C: [0, [0, 4, 7, 11, 14]], F: [5, [5, 9, 12, 16, 19]], G: [7, [7, 11, 14, 17, 21]], Am: [9, [9, 12, 16, 19, 23]], Dm: [2, [2, 5, 9, 12, 16]], Em: [4, [4, 7, 11, 14, 18]], D: [2, [2, 6, 9, 12, 16]] };
let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

/* each tune: beats in a bar, speed, the melody as "note beats" pairs (R is a rest), and one chord for each bar */
const TUNES = [
  { file: 'silent-night', bar: 3, bpm: 84, mel: 'G4 1.5 A4 .5 G4 1 E4 3 G4 1.5 A4 .5 G4 1 E4 3 D5 2 D5 1 B4 3 C5 2 C5 1 G4 3 A4 2 A4 1 C5 1.5 B4 .5 A4 1 G4 1.5 A4 .5 G4 1 E4 3 A4 2 A4 1 C5 1.5 B4 .5 A4 1 G4 1.5 A4 .5 G4 1 E4 3 D5 2 D5 1 F5 1.5 D5 .5 B4 1 C5 3 E5 3 C5 1 G4 1 E4 1 G4 1.5 F4 .5 D4 1 C4 6',
    ch: 'C C C C G G C C F F C C F F C C G G C C C G C C' },
  { file: 'deck-the-halls', bar: 4, bpm: 96, up: 12, mel: 'G4 1.5 F4 .5 E4 1 D4 1 C4 1 D4 1 E4 1 C4 1 D4 .5 E4 .5 F4 .5 D4 .5 E4 1.5 D4 .5 C4 1 B3 1 C4 2 G4 1.5 F4 .5 E4 1 D4 1 C4 1 D4 1 E4 1 C4 1 D4 .5 E4 .5 F4 .5 D4 .5 E4 1.5 D4 .5 C4 1 B3 1 C4 2 D4 1.5 E4 .5 F4 1 D4 1 E4 1.5 F4 .5 G4 1 D4 1 E4 .5 F#4 .5 G4 1 A4 .5 B4 .5 C5 1 B4 1 A4 1 G4 2 G4 1.5 F4 .5 E4 1 D4 1 C4 1 D4 1 E4 1 C4 1 A4 .5 A4 .5 A4 .5 A4 .5 G4 1.5 F4 .5 E4 1 D4 1 C4 2',
    ch: 'C Am Dm C C Am Dm C G C D G C Am F C' },
  { file: 'o-christmas-tree', bar: 3, bpm: 96, mel: 'R 2 G4 1 C5 .75 C5 .25 C5 1 D5 1 E5 .75 E5 .25 E5 1.5 E5 .5 D5 .5 E5 .5 F5 1 B4 1 D5 1 C5 1 G4 1 C5 .75 C5 .25 C5 1 D5 1 E5 .75 E5 .25 E5 1.5 E5 .5 D5 .5 E5 .5 F5 1 B4 1 D5 1 C5 1 G5 .5 E5 .5 A5 1.5 G5 .5 G5 .5 F5 .5 F5 1.5 F5 .5 F5 .5 D5 .5 G5 1.5 F5 .5 F5 .5 E5 .5 E5 2 G4 1 C5 .75 C5 .25 C5 1 D5 1 E5 .75 E5 .25 E5 1.5 E5 .5 D5 .5 E5 .5 F5 1 B4 1 D5 1 C5 2',
    ch: 'C C Am G C C Am G C F Dm G C C Am G C', down: 12 },
  { file: 'jingle-bells', bar: 4, bpm: 104, up: 12, mel: 'E4 1 E4 1 E4 2 E4 1 E4 1 E4 2 E4 1 G4 1 C4 1.5 D4 .5 E4 4 F4 1 F4 1 F4 1.5 F4 .5 F4 1 E4 1 E4 1 E4 .5 E4 .5 E4 1 D4 1 D4 1 E4 1 D4 2 G4 2 E4 1 E4 1 E4 2 E4 1 E4 1 E4 2 E4 1 G4 1 C4 1.5 D4 .5 E4 4 F4 1 F4 1 F4 1.5 F4 .5 F4 1 E4 1 E4 1 E4 .5 E4 .5 G4 1 G4 1 F4 1 D4 1 C4 4',
    ch: 'C Am C Am F C D G C Am C Am F C G C' },
  { file: 'we-wish-you', bar: 3, bpm: 104, mel: 'R 2 G4 1 C5 1 C5 .5 D5 .5 C5 .5 B4 .5 A4 1 A4 1 A4 1 D5 1 D5 .5 E5 .5 D5 .5 C5 .5 B4 1 G4 1 G4 1 E5 1 E5 .5 F5 .5 E5 .5 D5 .5 C5 1 A4 1 G4 .5 G4 .5 A4 1 D5 1 B4 1 C5 2 G4 1 C5 1 C5 1 C5 1 B4 2 B4 1 C5 1 B4 1 A4 1 G4 2 D5 1 E5 1 D5 1 C5 1 G5 1 G4 1 G4 .5 G4 .5 A4 1 D5 1 B4 1 C5 3',
    ch: 'C C F Dm G Am F G C C G Am G C C G C', down: 12 },
];

/* a mellow piano note: a round tone with a little warmth above it, a soft start, and a slow fade */
function piano(buf, at, f, len, vol) { const n0 = Math.floor(at * SR), n = Math.min(buf.length - n0, Math.floor(len * SR)), w = 2 * Math.PI * f / SR, tau = Math.max(.5, len / 3.2), w2 = w * 1.003;
  for (let i = 0; i < n; i++) { const t = i / SR, env = Math.exp(-t / tau) * Math.min(1, i / 180) * Math.min(1, (n - i) / 900);
    buf[n0 + i] += vol * env * (Math.sin(w * i + .9 * Math.exp(-t * 7) * Math.sin(w * i)) + .5 * Math.sin(w2 * i) + .22 * Math.sin(2 * w * i) * Math.exp(-t * 2.5) + .08 * Math.sin(3 * w2 * i) * Math.exp(-t * 4)); } }
/* a plucked double-bass note: deep and short */
function bass(buf, at, f, len, vol) { const n0 = Math.floor(at * SR), n = Math.min(buf.length - n0, Math.floor(len * SR)), w = 2 * Math.PI * f / SR;
  for (let i = 0; i < n; i++) { const t = i / SR, env = Math.exp(-t / (len * .45)) * Math.min(1, i / 120) * Math.min(1, (n - i) / 600); buf[n0 + i] += vol * env * (Math.sin(w * i) + .45 * Math.sin(2 * w * i) * Math.exp(-t * 5) + .2 * Math.sin(3 * w * i) * Math.exp(-t * 9)); } }
/* a brush on a snare: a short soft hiss */
function brush(buf, at, len, vol) { const n0 = Math.floor(at * SR), n = Math.min(buf.length - n0, Math.floor(len * SR)); let lp = 0, prev = 0;
  for (let i = 0; i < n; i++) { const x = rnd() * 2 - 1; lp += (x - lp) * .55; const hp = lp - prev; prev = lp; const u = i / n; buf[n0 + i] += vol * hp * Math.sin(Math.PI * Math.min(1, u * 4) / 2) * Math.pow(1 - u, 1.6); } }

function render(T) { const beat = 60 / T.bpm, tok = T.mel.split(' '), notes = []; let b = 0; for (let i = 0; i < tok.length; i += 2) { notes.push([tok[i], b, +tok[i + 1]]); b += +tok[i + 1]; }
  const chords = T.ch.split(' '), one = chords.length * T.bar, total = (one * 2 + T.bar) * beat + 5, buf = new Float64Array(Math.ceil(total * SR));
  if (Math.abs(b - one) > .01) console.log('  note:', T.file, 'melody is', b, 'beats, chords are', one);
  /* swing: a note on the half-beat comes late, as jazz plays it; quarter-beats lean the same way */
  const sw = x => { const w = Math.floor(x), fr = x - w; return (w + (fr < .5 ? fr * 1.28 : .64 + (fr - .5) * .72)) * beat; };
  const tr = (T.up || 0) - (T.down || 0);
  for (let pass = 0; pass < 2; pass++) { const off = pass * one;
    /* the tune on the piano, each note a hair early or late and a touch louder or softer, as a hand plays; second time round an octave up, with a quiet note a third below now and then */
    notes.forEach(([n, at, d], k) => { if (n === 'R') return; const m = midi(n) + tr + (pass ? 12 : 0), t0 = sw(off + at) + (rnd() - .5) * .018; piano(buf, t0, hz(m), Math.max(.5, d * beat * 1.5), .26 * (.85 + rnd() * .3) * (pass ? .8 : 1)); if (pass && d >= 1 && k % 2 === 0) piano(buf, t0 + .01, hz(m - (rnd() < .5 ? 8 : 9)), d * beat * 1.3, .07); });
    chords.forEach((c, k) => { const [root, tones] = CH[c], next = CH[chords[(k + 1) % chords.length]][0], t0 = off + k * T.bar;
      /* bass walks: root, then up through the chord, then a step below the next bar's root */
      const r = 36 + (root > 7 ? root - 12 : root), nr = 36 + (next > 7 ? next - 12 : next), walk = T.bar === 4 ? [r, r + (tones[1] - tones[0]), r + 7, nr - 1] : [r, r + 7, nr + (nr > r ? -2 : 2)];
      walk.forEach((m, j) => bass(buf, sw(t0 + j), hz(m), beat * 1.05, j ? .34 : .42));
      /* chords: the third, seventh and ninth, placed off the beat, never the same way two bars running */
      const voic = [tones[1], tones[3], tones[4], tones[2] + 12].map(x => 48 + x), hits = T.bar === 4 ? (k % 2 ? [1.5, 3] : [0, 2.5]) : (k % 2 ? [1, 2.5] : [0, 1.5]);
      hits.forEach((h, j) => voic.forEach((m, v) => { if (v === 3 && j) return; piano(buf, sw(t0 + h) + v * .012, hz(m), beat * (h % 1 ? .9 : 1.6), .055); }));
      /* brushes: a soft sweep on every beat, a lighter tap on the swung half-beat */
      for (let j = 0; j < T.bar; j++) { brush(buf, sw(t0 + j), beat * .5, (T.bar === 4 ? (j % 2 ? .16 : .09) : (j ? .13 : .08))); if (j % 2 || T.bar === 3 && j) brush(buf, sw(t0 + j + .5), .09, .07); } }); }
  /* the last chord, rolled upward and left to ring */
  { const t0 = one * 2 * beat; bass(buf, t0, hz(36), 4, .45); [52, 55, 59, 62, 67, 72].forEach((m, i) => piano(buf, t0 + i * .09, hz(m), 4.6, .11)); brush(buf, t0, 1.4, .08); }
  let peak = 0; for (let i = 0; i < buf.length; i++) peak = Math.max(peak, Math.abs(buf[i]));
  const pcm = Buffer.alloc(44 + buf.length * 2); pcm.write('RIFF', 0); pcm.writeUInt32LE(36 + buf.length * 2, 4); pcm.write('WAVEfmt ', 8); pcm.writeUInt32LE(16, 16); pcm.writeUInt16LE(1, 20); pcm.writeUInt16LE(1, 22); pcm.writeUInt32LE(SR, 24); pcm.writeUInt32LE(SR * 2, 28); pcm.writeUInt16LE(2, 32); pcm.writeUInt16LE(16, 34); pcm.write('data', 36); pcm.writeUInt32LE(buf.length * 2, 40);
  for (let i = 0; i < buf.length; i++) pcm.writeInt16LE(Math.round(buf[i] / peak * 30000), 44 + i * 2);
  const wav = path.join(OUT, T.file + '.wav'), m4a = path.join(OUT, T.file + '.m4a'); fs.writeFileSync(wav, pcm);
  /* a little room echo, slightly different on each side so it sounds wide; the top rolled off so it is warm; then the same soft loudness as the other worlds' music (-21 LUFS) */
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', wav, '-filter_complex', '[0:a]asplit=2[l][r];[l]aecho=0.8:0.7:47|101|197:0.22|0.15|0.1[le];[r]aecho=0.8:0.7:59|113|179:0.22|0.15|0.1[re];[le][re]amerge=inputs=2,lowpass=f=6500,loudnorm=I=-21:TP=-2:LRA=11,afade=t=in:d=0.05', '-ar', '44100', '-c:a', 'aac', '-b:a', '128k', m4a]);
  fs.unlinkSync(wav); console.log(T.file + '.m4a', Math.round(total) + 's'); }
TUNES.forEach(render);
