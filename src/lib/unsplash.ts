export type UnsplashPhoto = {
  id: string;
  url: string | null;
  alt: string | null;
  userName: string | null;
  userLink: string | null;
  photoLink: string | null;
};

export async function getRandomPhoto(query?: string): Promise<UnsplashPhoto> {
  // Prefer server proxy to keep key secret; proxy endpoint is /api/unsplash
  const endpoint = '/api/unsplash' + (query ? `?query=${encodeURIComponent(query)}` : '');

  try {
    const res = await fetch(endpoint);
    if (res.ok) {
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = await res.json();
        return data as UnsplashPhoto;
      }

      // If server returned something that's not JSON (for example when running
      // Vite locally and the file is served instead of executed), fall back
      // to a direct client-side request below.
    }
    // If we get here, either res.ok is false or content-type wasn't JSON.
  } catch (err) {
    // swallow and try direct method below
    console.debug('Proxy request failed, will try direct Unsplash request', err);
  }

  // Fallback: try direct client-side call using VITE_UNSPLASH_ACCESS_KEY.
  const key = (import.meta as any).env?.VITE_UNSPLASH_ACCESS_KEY;
  if (key) {
    return getRandomPhotoDirect(query, key);
  }

  throw new Error('Failed to fetch from /api/unsplash and no VITE_UNSPLASH_ACCESS_KEY available');
}

// Optional: direct client-side call (not recommended for private keys)
export async function getRandomPhotoDirect(query?: string, accessKey?: string): Promise<UnsplashPhoto> {
  if (!accessKey) throw new Error('Missing Unsplash access key for direct request');
  const url = new URL('https://api.unsplash.com/photos/random');
  url.searchParams.set('orientation', 'landscape');
  if (query) url.searchParams.set('query', query);

  const r = await fetch(url.toString(), { headers: { Authorization: `Client-ID ${accessKey}` } });
  if (!r.ok) throw new Error(`Unsplash direct error: ${r.status}`);
  const d = await r.json();
  return {
    id: d.id,
    url: d.urls?.regular || d.urls?.full || null,
    alt: d.alt_description || null,
    userName: d.user?.name || null,
    userLink: d.user?.links?.html || null,
    photoLink: d.links?.html || null,
  };
}
