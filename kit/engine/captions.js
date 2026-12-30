// WORDS ON SCREEN. One or two at a time, on the exact moment they are said. A few hot words get a colour, most don't.
// scene.captions = { hot: ['dog', 'fifteen'], y: 0.76, color: '#ffc93c' }  or  captions: false
const clean = s => s.toLowerCase().replace(/[^a-z0-9']/g, '');
export function group(words, most = 2) { // breaks at punctuation and at pauses, never more than `most` words
  const out = []; let g = [];
  words.forEach((w, i) => { g.push(w); const next = words[i + 1], letters = g.reduce((n, q) => n + q[0].length, 0); if (g.length >= most || letters > 11 || /[.?!,:;]["']?$/.test(w[0]) || !next || next[1] - w[2] > 0.25) { out.push(g); g = []; } });
  return out.map((g, i) => ({ words: g, from: g[0][1], to: 0 })).map((g, i, all) => ({ ...g, to: Math.min(all[i + 1]?.from ?? 1e9, g.words.at(-1)[2] + 0.35) }));
}
export function captions(words, { width, height, hot = [], y = 0.76, color = '#ffc93c', most = 2 }) {
  const G = group(words, most), H = new Set(hot.map(clean)), size = Math.min(width, height) * 0.088;
  return (x, u) => {
    const g = G.find(q => u >= q.from && u < q.to); if (!g) return;
    const T = g.words.map(w => ({ text: (H.has(clean(w[0])) ? w[0].toUpperCase() : w[0]).replace(/[.,;:]$/, ''), hot: H.has(clean(w[0])) })), pop = 1 + 0.16 * Math.max(0, 1 - (u - g.from) / 0.09), gap = size * 0.28;
    x.save(); x.font = `900 ${size}px "Arial Black", "Archivo Black", Impact, system-ui, sans-serif`; x.textBaseline = 'middle'; x.lineJoin = 'round';
    const W = T.map(t => x.measureText(t.text).width), total = W.reduce((a, b) => a + b, 0) + gap * (T.length - 1), k = pop * Math.min(1, width * 0.88 / total); x.translate(width / 2, height * y); x.scale(k, k);
    let at = -total / 2; T.forEach((t, i) => { x.lineWidth = size * 0.26; x.strokeStyle = '#1a1420'; x.strokeText(t.text, at, 0); x.fillStyle = t.hot ? color : '#fffaf0'; x.fillText(t.text, at, 0); at += W[i] + gap; }); x.restore();
  };
}
