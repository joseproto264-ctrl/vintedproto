// Player heartbeat: says "I'm playing" and picks up any surprises waiting for this player.
const { pipe, body, ID } = require('./_db');
const clip = (s, n) => String(s || '').replace(/[^\w #-]/g, '').slice(0, n);
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).end();
  const b = await body(req);
  if (!ID.test(b.id || '')) return res.status(400).json({ error: 'bad id' });
  const info = { id: b.id, name: clip(b.name, 30), tab: clip(b.tab, 10), color: /^#[0-9a-f]{6}$/i.test(b.color) ? b.color : '#ff8fc7',
    tex: clip(b.tex, 12), face: !!b.face, stk: Math.max(0, Math.min(99, b.stk | 0)) };
  try {
    const now = Date.now(), q = 'cmd:' + b.id;
    const [, , , cmds] = await pipe([
      ['SET', 'p:' + b.id, JSON.stringify(info), 'EX', '2592000'],  // remembered for 30 days
      ['ZADD', 'players', String(now), b.id],
      ['ZREMRANGEBYSCORE', 'players', '0', String(now - 2592000000)],
      ['LRANGE', q, '0', '-1'],
      ['DEL', q],
    ]);
    res.json({ cmds: (cmds || []).map(c => { try { return JSON.parse(c) } catch { return null } }).filter(Boolean) });
  } catch (e) { res.status(e.code === 'no-db' ? 503 : 500).json({ error: e.code || 'db' }); }
};
