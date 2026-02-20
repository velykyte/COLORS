import { db } from '../lib/instantdb';
import { PaletteCard } from './PaletteCard';
import { CategoryFilter } from './CategoryFilter';
import { useState, useMemo } from 'react';

export function PaletteGrid() {
  const [categoryFilter, setCategoryFilter] = useState('');
  const { data, isLoading } = db.useQuery({ palettes: {} });
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const allCategories = useMemo(() => {
    if (!data?.palettes) return [];
    
    const categorySet = new Set<string>();
    Object.values(data.palettes).forEach((palette) => {
      (palette.categories ?? []).forEach((cat) => categorySet.add(cat));
    });
    return Array.from(categorySet).sort();
  }, [data]);

  const filteredPalettes = useMemo(() => {
    if (!data?.palettes) return [];
    const palettes = Object.values(data.palettes);
    // exclude deleted palettes
    const visible = palettes.filter((p) => !p.deleted);

    if (!categoryFilter.trim()) {
      return visible;
    }

    const filterLower = categoryFilter.toLowerCase().trim();
    return visible.filter((palette) =>
      (palette.categories ?? []).some((cat) =>
        cat.toLowerCase().includes(filterLower)
      )
    );
  }, [data, categoryFilter]);

  if (isLoading) {
    return <div className="loading">Loading palettes...</div>;
  }

  return (
    <div className="palette-grid-container">
      <CategoryFilter value={categoryFilter} onChange={setCategoryFilter} allCategories={allCategories} />
      {filteredPalettes.length === 0 ? (
        <div className="empty-state">
          {categoryFilter
            ? 'No palettes found matching this category'
            : 'No palettes yet. Upload an image to get started!'}
        </div>
      ) : (
        <div className="palette-grid">
          {filteredPalettes.map((palette) => (
            <PaletteCard key={palette.id} palette={palette} onViewFullSize={setSelectedImage} />
          ))}
        </div>
      )}
      {selectedImage && (
        <div className="image-modal" onClick={() => setSelectedImage(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="close-button" onClick={() => setSelectedImage(null)}>×</button>
            <img src={selectedImage} alt="Full size" className="modal-image" />
          </div>
        </div>
      )}
    </div>
  );
}
