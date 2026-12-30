// node tools/pace.mjs <scene>   Is it moving fast enough? New shot about every 2 seconds, and a camera that almost never stands still.
import { serve, openFilm, readArgs, fail } from './lib.mjs';
const scene = readArgs({})._[0] ?? fail('Which scene? For example: npm run pace -- wind'), server = await serve(), film = await openFilm(server, scene, { width: 270, height: 480 }).catch(e => { server.close(); fail(e.message); });
try { const S = await film.run('__film.shots'), total = S.reduce((n, s) => n + s.length, 0), mean = total / S.length, moving = S.filter(s => s.moving).reduce((n, s) => n + s.length, 0) / total, slow = S.map((s, i) => ({ ...s, n: i + 1 })).filter(s => s.length > 4);
  console.log(`${S.length} shots in ${total.toFixed(1)} s: a new one every ${mean.toFixed(2)} s (aim for 1.7 to 2.5)\ncamera moving ${Math.round(moving * 100)}% of the time (aim for 90 or more)`); for (const s of slow) console.log(`shot ${s.n} at ${s.at.toFixed(1)} s holds for ${s.length.toFixed(1)} s: cut it, unless the joke needs it`); if (mean > 2.8 || moving < 0.85) process.exitCode = 2;
} finally { await film.close(); server.close(); }
