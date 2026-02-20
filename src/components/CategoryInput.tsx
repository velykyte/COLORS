import { useState, KeyboardEvent } from 'react';

interface CategoryInputProps {
  categories: string[];
  onAddCategory: (category: string) => void;
  onRemoveCategory: (category: string) => void;
}

export function CategoryInput({
  categories,
  onAddCategory,
  onRemoveCategory,
}: CategoryInputProps) {
  const [inputValue, setInputValue] = useState('');

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && inputValue.trim()) {
      e.preventDefault();
      const category = inputValue.trim();
      if (!categories.includes(category)) {
        onAddCategory(category);
        setInputValue('');
      }
    }
  };

  return (
    <div className="category-input">
      <input
        type="text"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Add category (press Enter)"
        className="category-input-field"
      />
      {categories.length > 0 && (
        <div className="category-tags">
          {categories.map((category) => (
            <span key={category} className="category-tag">
              {category}
              <button
                onClick={() => onRemoveCategory(category)}
                className="category-remove"
                aria-label={`Remove ${category}`}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
