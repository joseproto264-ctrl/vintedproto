// Admin panel API. The code lives only in the ADMIN_CODE environment variable on Vercel.
const { pipe, body, ID } = require('./_db');
const COLORS = ['#ff8fc7', '#b9a2ff', '#7fe3c4', '#79c7ff', '#ffe36e', '#ffb08a', '#ff4d6d', '#5a3aa8', '#f6f1ec'];
const OK = {
  color: COLORS, tex: ['Glossy', 'Clear', 'Crunchy', 'Butter', 'Fluffy', 'Icee', 'Jelly'],
  addon: ['wax', 'foam', 'glitter', 'sprinkles', 'fishbowl', 'charms'],
  fx: ['swirl', 'tall', 'squash', 'wobbly', 'bulge', 'off'],
  party: ['confetti', 'glow', 'friend', 'wobble', 'surprise'],
  sound: ['boing', 'giggle', 'squelch', 'yay', 'oof', 'wee', 'pop'],
  photo: { test: v => typeof v === 'string' && v.length < 80000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(v) },
  flash: { test: v => typeof v === 'string' && v.length < 200000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(v) },
  sticker: ['poke', 'hard', 'wax', 'face', 'silly', 'story', 'surprise', 'friend', 'glow', 'pop20', 'squishy', 'sand', 'toast', 'tabs', 'save'],
};
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).end();
  const CODE = process.env.ADMIN_CODE;
  if (!CODE) return res.status(503).json({ error: 'no-code' });
  const b = await body(req);
  const ip = String(req.headers['x-forwarded-for'] || 'x').split(',')[0].trim().slice(0, 45);
  try {
    const [fails] = await pipe([['GET', 'fail:' + ip]]);
    if ((fails | 0) >= 8) return res.status(429).json({ error: 'wait' });
    if (String(b.code || '') !== CODE) {
      await pipe([['INCR', 'fail:' + ip], ['EXPIRE', 'fail:' + ip, '900']]);
      return res.status(401).json({ error: 'wrong' });
    }
    if (b.action === 'list') {
      const now = Date.now();
      // everyone seen in the last 30 days, most recent first; online = seen in the last 15 seconds
      const [, flat] = await pipe([['ZREMRANGEBYSCORE', 'players', '0', String(now - 2592000000)], ['ZRANGE', 'players', '0', '99', 'REV', 'WITHSCORES']]);
      const ids = [], seen = {};
      for (let i = 0; i < (flat || []).length; i += 2) { ids.push(flat[i]); seen[flat[i]] = +flat[i + 1]; }
      if (!ids.length) return res.json({ players: [], now });
      const [vals] = await pipe([['MGET', ...ids.map(i => 'p:' + i)]]);
      const players = vals.map(v => { try { return JSON.parse(v) } catch { return null } }).filter(Boolean)
        .map(p => ({ ...p, seen: seen[p.id], online: now - seen[p.id] < 15000 }));
      return res.json({ players, now });
    }
    if (b.action === 'send') {
      const c = b.cmd || {};
      const ok = OK[c.k] && (Array.isArray(OK[c.k]) ? OK[c.k].includes(c.v) : OK[c.k].test(c.v));
      if (!ok) return res.status(400).json({ error: 'bad cmd' });
      let to = b.to;
      if (to === 'all') { const now = Date.now(); to = await pipe([['ZRANGEBYSCORE', 'players', String(now - 15000), '+inf']]).then(r => r[0] || []); }
      else to = [to];
      to = to.filter(i => ID.test(i)).slice(0, 200);
      const msg = JSON.stringify({ k: c.k, v: c.v });
      if (to.length) await pipe(to.flatMap(i => [['RPUSH', 'cmd:' + i, msg], ['LTRIM', 'cmd:' + i, '-10', '-1'], ['EXPIRE', 'cmd:' + i, '86400']]));
      return res.json({ sent: to.length });
    }
    res.json({ ok: true });
  } catch (e) { res.status(e.code === 'no-db' ? 503 : 500).json({ error: e.code || 'db' }); }
};
