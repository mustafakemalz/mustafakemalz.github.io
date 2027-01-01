// Homelab durumunu sunucu tarafında okur. Adres Vercel'deki LAB_URL değişkeninde durur.
// Dışarıya yalnızca panelin gösterdiği alanlar çıkar; sunucu ileride fazlasını yollasa bile sızmaz.
const num = (v) => (Number.isFinite(v) ? v : 0);
const str = (v) => String(v ?? '').slice(0, 40);

export default async function handler(req, res) {
  try {
    const r = await fetch(process.env.LAB_URL, { signal: AbortSignal.timeout(5000) });
    if (!r.ok) throw new Error(String(r.status));
    const j = await r.json();
    res.setHeader('Cache-Control', 's-maxage=10, stale-while-revalidate=30');
    res.status(200).json({
      host: str(j.host),
      uptime: num(j.uptime),
      cpu: num(j.cpu),
      ram: { used: num(j.ram?.used), total: num(j.ram?.total) },
      temp: Number.isFinite(j.temp) ? j.temp : null,
      services: (j.services || []).slice(0, 12).map((s) => ({ name: str(s.name), desc: str(s.desc), up: !!s.up })),
    });
  } catch {
    res.setHeader('Cache-Control', 's-maxage=10');
    res.status(503).json({ error: 'unreachable' });
  }
}
