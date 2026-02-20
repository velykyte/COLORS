/* React import not required with new JSX runtime */
import { db, tx } from '../lib/instantdb';
import type { Palette } from '../types/palette';

interface UserPageProps {
  onClose: () => void;
}

export function UserPage({ onClose }: UserPageProps) {
  const { user } = db.useAuth();
  const { data, isLoading } = db.useQuery({ palettes: {} });

  if (!user) {
    return (
      <div className="user-page">
        <h2>Profile</h2>
        <p>Please sign in to view your profile.</p>
        <button className="auth-button" onClick={onClose}>Back</button>
      </div>
    );
  }

  if (isLoading) {
    return <div className="loading">Loading profile…</div>;
  }

  const palettes: Palette[] = data?.palettes ? Object.values(data.palettes) : [];

  const visiblePalettes = palettes.filter(p => !p.deleted);
  const uploaded = visiblePalettes.filter(p => p.createdBy === user.id);
  const liked = visiblePalettes.filter(p => (p.likedBy || []).includes(user.id));

  // Categories created by the user are derived from their uploaded palettes
  const categoriesSet = new Set<string>();
  uploaded.forEach(p => (p.categories || []).forEach(c => categoriesSet.add(c)));
  const categories = Array.from(categoriesSet).sort();

  return (
    <div className="user-page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Your profile</h2>
        <button className="auth-button" onClick={onClose}>Close</button>
      </div>

      <section>
        <h3>Uploaded photos ({uploaded.length})</h3>
          {uploaded.length === 0 ? (
          <div className="empty-state">You haven't uploaded any photos yet.</div>
        ) : (
          <div className="palette-grid">
            {uploaded.map((p) => (
              <div key={p.id} className="palette-card">
                <div className="palette-thumbnail">
                  <img src={p.imageDataUrl} alt="Uploaded" />
                </div>
                <div className="palette-colors">
                  {(p.colors ?? []).map((color, i) => (
                    <div key={i} className="color-swatch" style={{ backgroundColor: color }}>
                      <span className="color-hex">{color}</span>
                    </div>
                  ))}
                </div>
                <div className="palette-actions">
                  <button
                    className="like-button"
                    onClick={() => {
                      // nothing: show count
                    }}
                  >
                    {(p.likedBy || []).length} likes
                  </button>
                  <button
                    className="auth-button"
                    onClick={() => {
                      // soft-delete the palette
                      db.transact((tx as any).palettes[p.id].update({ deleted: true }));
                    }}
                  >
                    Delete
                  </button>
                </div>
                <div className="palette-categories">
                  {(p.categories || []).map((c) => (
                    <span key={c} className="category-tag">{c}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section style={{ marginTop: 24 }}>
        <h3>Liked palettes ({liked.length})</h3>
        {liked.length === 0 ? (
          <div className="empty-state">You haven't liked any palettes yet.</div>
        ) : (
          <div className="palette-grid">
            {liked.map((p) => (
              <div key={p.id} className="palette-card">
                <div className="palette-thumbnail">
                  <img src={p.imageDataUrl} alt="Liked" />
                </div>
                <div className="palette-colors">
                  {(p.colors ?? []).map((color, i) => (
                    <div key={i} className="color-swatch" style={{ backgroundColor: color }}>
                      <span className="color-hex">{color}</span>
                    </div>
                  ))}
                </div>
                <div className="palette-actions">
                  <button
                    className={`like-button liked`}
                    onClick={() => {
                      // unlike from profile
                      const newLiked = (p.likedBy || []).filter((id) => id !== user.id);
                      db.transact((tx as any).palettes[p.id].update({ likedBy: newLiked }));
                    }}
                  >
                    ❤️ Unlike
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section style={{ marginTop: 24 }}>
        <h3>Your categories ({categories.length})</h3>
        {categories.length === 0 ? (
          <div className="empty-state">You haven't created any categories yet.</div>
        ) : (
          <div style={{ marginTop: 8 }}>
            {categories.map((c) => (
              <div key={c} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <div className="category-tag">{c}</div>
                <button
                  className="auth-button"
                  onClick={() => {
                    // remove category `c` from all palettes
                    const toUpdate = palettes.filter((p) => (p.categories || []).includes(c));
                    toUpdate.forEach((p) => {
                      const updated = (p.categories || []).filter((x) => x !== c);
                      db.transact((tx as any).palettes[p.id].update({ categories: updated }));
                    });
                  }}
                >
                  Delete category
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default UserPage;
