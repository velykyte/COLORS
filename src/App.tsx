import { useState } from 'react';
import { id } from '@instantdb/react';
import { db, tx } from './lib/instantdb';
import Auth from './components/Auth';
import UserPage from './components/UserPage';
import { ImageUpload } from './components/ImageUpload';
import { PaletteGrid } from './components/PaletteGrid';
import RandomImageButton from './components/RandomImageButton';
import './App.css';

function App() {
  const [showSuccess, setShowSuccess] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const { isLoading, error, user } = db.useAuth();

  const handlePaletteGenerated = (imageDataUrl: string, colors: string[]) => {
    console.log('Palette generated successfully');
    db.transact(
      tx.palettes[id()].update({
        imageDataUrl,
        colors,
        likedBy: [],
        categories: [],
        createdAt: Date.now(),
        createdBy: user?.id ?? null,
        deleted: false,
      })
    );
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 5000);
  };

  if (error) {
    return (
      <div className="guest-prompt">
        <h1>Something went wrong</h1>
        <p>{error.message}</p>
        <button
          type="button"
          className="guest-button"
          onClick={() => window.location.reload()}
        >
          Reload
        </button>
      </div>
    );
  }

  // Brief loading state only; then show the app (no auth required for this version)
  if (isLoading) {
    return (
      <div className="guest-prompt">
        <h1>Color Palette Generator</h1>
        <p>Loading…</p>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Color Palette Generator</h1>
        <p>Upload an image to extract its dominant colors</p>
        <div className="auth-container">
          <Auth onOpenProfile={() => setShowProfile(true)} />
        </div>
      </header>

      {showSuccess && (
        <div className="success-message">great success!</div>
      )}

      <main className="app-main">
        {showProfile ? (
          <section className="palettes-section">
            <UserPage onClose={() => setShowProfile(false)} />
          </section>
        ) : (
          <>
            <section className="upload-section">
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 24,
                width: '100%',
                maxWidth: 480,
                margin: '0 auto',
              }}>
                <ImageUpload onPaletteGenerated={handlePaletteGenerated} />
                <RandomImageButton onSavePalette={handlePaletteGenerated} />
              </div>
            </section>

            <section className="palettes-section">
              <PaletteGrid />
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default App;
