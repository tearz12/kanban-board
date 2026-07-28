import { useBoardStore } from '../store/useBoardStore';

export function TagFilterBar() {
  const tags = useBoardStore((s) => s.tags);
  const activeTagFilters = useBoardStore((s) => s.activeTagFilters);
  const toggleTagFilter = useBoardStore((s) => s.toggleTagFilter);
  const clearTagFilters = useBoardStore((s) => s.clearTagFilters);

  const tagList = Object.values(tags);
  if (tagList.length === 0) return null;

  return (
    <div className="tag-filter-bar">
      <span className="tag-filter-label">Filter by tag</span>
      {tagList.map((tag) => {
        const selected = activeTagFilters.includes(tag.id);
        return (
          <span
            key={tag.id}
            role="button"
            tabIndex={0}
            className={`tag-chip${selected ? ' selected' : ''}`}
            style={{ background: tag.color }}
            onClick={() => toggleTagFilter(tag.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') toggleTagFilter(tag.id);
            }}
          >
            {tag.name}
          </span>
        );
      })}
      {activeTagFilters.length > 0 && (
        <button type="button" className="tag-filter-clear" onClick={clearTagFilters}>
          Clear filters
        </button>
      )}
    </div>
  );
}
