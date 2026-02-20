import { useState } from 'react';
import { getRandomPhoto, UnsplashPhoto } from '../lib/unsplash';
import { extractColors } from '../utils/colorExtraction';

interface RandomImageButtonProps {
  query?: string;
  onSavePalette?: (imageUrl: string, colors: string[]) => void;
}

export default function RandomImageButton({ query, onSavePalette }: RandomImageButtonProps) {
  const [photo, setPhoto] = useState<UnsplashPhoto | null>(null);
  const [palette, setPalette] = useState<string[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleClick = async () => {
    setLoading(true);
    setError(null);
    setPalette(null);
    try {
      const p = await getRandomPhoto(query);
      setPhoto(p);
      if (p.url) {
        const colors = await extractColors(p.url, 6);
        setPalette(colors);
      }
    } catch (err: any) {
      console.error(err);
      setError(err?.message || String(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button
        onClick={handleClick}
        disabled={loading}
        className="upload-button"
      >
        {loading ? 'Loading…' : 'Random image'}
      </button>

      {error && <div style={{ color: 'red', marginTop: 8 }}>{error}</div>}

      {photo && (
        <div style={{ marginTop: 12 }}>
          <img
            src={photo.url ?? undefined}
            alt={photo.alt ?? 'Unsplash photo'}
            style={{ maxWidth: '100%', height: 'auto', borderRadius: 6 }}
            crossOrigin="anonymous"
          />

          <div style={{ fontSize: 12, marginTop: 6 }}>
            Photo: {photo.userLink ? (
              <a href={photo.userLink} target="_blank" rel="noreferrer">{photo.userName ?? 'Author'}</a>
            ) : (
              photo.userName ?? 'Author'
            )} on {photo.photoLink ? (
              <a href={photo.photoLink} target="_blank" rel="noreferrer">Unsplash</a>
            ) : 'Unsplash'}
          </div>
        </div>
      )}

      {palette && (
        <>
          <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
            {palette.map(c => (
              <div key={c} title={c} style={{ background: c, width: 40, height: 40, borderRadius: 4 }} />
            ))}
          </div>
          {photo?.url && onSavePalette && (
            <button
              className="upload-button"
              style={{ marginTop: 12 }}
              onClick={() => onSavePalette(photo.url!, palette)}
            >
              Save palette
            </button>
          )}
        </>
      )}
    </div>
  );
}
