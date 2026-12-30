// Homelab durumunu sunucu tarafında okur ve aynı adresten verir.
// Tarayıcı doğrudan Tailscale Funnel'a gitmez: tailnet içindeki cihazlarda o adres
// özel bir IP'ye çözülüyor ve tarayıcı isteği engelliyordu.
const LAB_URL = process.env.LAB_URL || 'https://homelab.tailf2dea4.ts.net/status';

export default async function handler(req, res) {
  try {
    const r = await fetch(LAB_URL, { signal: AbortSignal.timeout(5000) });
    if (!r.ok) throw new Error(String(r.status));
    const j = await r.json();
    res.setHeader('Cache-Control', 's-maxage=10, stale-while-revalidate=30');
    res.status(200).json(j);
  } catch {
    res.setHeader('Cache-Control', 's-maxage=10');
    res.status(503).json({ error: 'unreachable' });
  }
}
