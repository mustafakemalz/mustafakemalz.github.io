// GitHub katkı takvimini sunucuda okur (jeton gerekmez) ve 1 saat önbellekte tutar.
// Dönen veri küçüktür: her gün için [tarih, seviye 0-4, katkı sayısı].
const USER = process.env.GITHUB_USER || 'mustafakemalz';

export default async function handler(req, res) {
  try {
    const r = await fetch(`https://github.com/users/${USER}/contributions`, {
      headers: { 'User-Agent': 'muskz.tech', Accept: 'text/html' },
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) throw new Error(String(r.status));
    const html = await r.text();

    // İpucu metinlerinden günlük sayı: "8 contributions on January 4th." / "No contributions on ..."
    const tips = {};
    for (const m of html.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>([^<]+)<\/tool-tip>/g)) {
      const n = /^\s*([\d,]+)\s+contribution/.exec(m[2]);
      tips[m[1]] = n ? Number(n[1].replace(/,/g, '')) : 0;
    }

    const days = [];
    for (const c of html.split('<td').slice(1)) {
      if (!/ContributionCalendar-day/.test(c)) continue;
      const date = /\bdata-date="(\d{4}-\d{2}-\d{2})"/.exec(c);
      if (!date) continue;
      const lvl = /\bdata-level="(\d)"/.exec(c);
      const id = /\bid="([^"]+)"/.exec(c);
      days.push([date[1], lvl ? Number(lvl[1]) : 0, id && tips[id[1]] ? tips[id[1]] : 0]);
    }
    if (days.length < 300) throw new Error('parse');
    days.sort((a, b) => (a[0] < b[0] ? -1 : 1));

    res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400');
    res.status(200).json({ user: USER, days });
  } catch (e) {
    console.error('github', e.message);
    res.setHeader('Cache-Control', 'no-store');
    res.status(502).json({ error: 'unavailable' });
  }
}
