import { useState } from 'react';
import { db, tx } from '../lib/instantdb';
import { CategoryInput } from './CategoryInput';
import type { Palette } from '../types/palette';

interface PaletteCardProps {
  palette: Palette;
  onViewFullSize: (imageUrl: string) => void;
}

export function PaletteCard({ palette, onViewFullSize }: PaletteCardProps) {
  const [localCategories, setLocalCategories] = useState<string[]>(palette.categories ?? []);
  const { user } = db.useAuth();

  const isLiked = user ? palette.likedBy?.includes(user.id) : false;

  const handleLike = () => {
    if (!user) {
      alert('Please sign in to like palettes');
      return;
    }

    const newLikedBy = isLiked
      ? palette.likedBy.filter(id => id !== user.id)
      : [...(palette.likedBy || []), user.id];

    db.transact(
      tx.palettes[palette.id].update({ likedBy: newLikedBy })
    );
  };

  const handleAddCategory = (category: string) => {
    const updatedCategories = [...localCategories, category];
    setLocalCategories(updatedCategories);
    db.transact(
      tx.palettes[palette.id].update({ categories: updatedCategories })
    );
  };

  const handleRemoveCategory = (category: string) => {
    const updatedCategories = localCategories.filter((c) => c !== category);
    setLocalCategories(updatedCategories);
    db.transact(
      tx.palettes[palette.id].update({ categories: updatedCategories })
    );
  };

  const handleCopyColor = async (color: string) => {
    try {
      await navigator.clipboard.writeText(color);
      // Optional: Show a brief success message or tooltip
      alert(`Copied ${color} to clipboard!`);
    } catch (err) {
      console.error('Failed to copy color:', err);
      alert('Failed to copy color. Please try again.');
    }
  };

  return (
    <div className="palette-card">
      <div className="palette-thumbnail">
        <img 
          src={palette.imageDataUrl} 
          alt="Palette source" 
          onClick={() => onViewFullSize(palette.imageDataUrl)}
          style={{ cursor: 'pointer' }}
        />
      </div>
      <div className="palette-colors">
        {(palette.colors ?? []).map((color, index) => (
          <div
            key={index}
            className="color-swatch"
            style={{ backgroundColor: color }}
            title={`Click to copy ${color}`}
            onClick={() => handleCopyColor(color)}
          >
            <span className="color-hex">{color}</span>
          </div>
        ))}
      </div>
      <div className="palette-actions">
        <button onClick={handleLike} className={`like-button ${isLiked ? 'liked' : ''}`}>
          {isLiked ? '❤️' : '🤍'} {palette.likedBy?.length ?? 0}
        </button>
      </div>
      <div className="palette-categories">
        <CategoryInput
          categories={localCategories}
          onAddCategory={handleAddCategory}
          onRemoveCategory={handleRemoveCategory}
        />
      </div>
    </div>
  );
}
