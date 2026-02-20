export default async function handler(req, res) {
  try {
    const key = process.env.UNSPLASH_ACCESS_KEY || process.env.UNSPLASH_KEY || process.env.VERCEL_UNSPLASH_ACCESS_KEY;
    if (!key) {
      res.status(500).json({ error: 'Missing UNSPLASH_ACCESS_KEY on server' });
      return;
    }

    const url = new URL('https://api.unsplash.com/photos/random');
    url.searchParams.set('orientation', 'landscape');
    if (req.query && req.query.query) url.searchParams.set('query', req.query.query);

    const r = await fetch(url.toString(), {
      headers: { Authorization: `Client-ID ${key}` },
    });

    if (!r.ok) {
      const text = await r.text();
      res.status(r.status).json({ error: 'Unsplash error', details: text });
      return;
    }

    const data = await r.json();
    const out = {
      id: data.id,
      url: data.urls?.regular || data.urls?.full || null,
      alt: data.alt_description || null,
      userName: data.user?.name || null,
      userLink: data.user?.links?.html || null,
      photoLink: data.links?.html || null,
    };

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
    res.status(200).json(out);
  } catch (err) {
    res.status(500).json({ error: 'Server error', details: String(err) });
  }
}
