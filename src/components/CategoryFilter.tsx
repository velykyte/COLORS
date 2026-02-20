interface CategoryFilterProps {
  value: string;
  onChange: (value: string) => void;
  allCategories: string[];
}

export function CategoryFilter({ value, onChange, allCategories }: CategoryFilterProps) {
  return (
    <div className="category-filter">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Filter by category..."
        className="filter-input"
      />
      {allCategories.length > 0 && (
        <div className="category-list">
          <h4>All Categories:</h4>
          <div className="category-tags">
            {allCategories.map((cat) => (
              <button
                key={cat}
                onClick={() => onChange(cat)}
                className={`category-tag ${value === cat ? 'active' : ''}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
