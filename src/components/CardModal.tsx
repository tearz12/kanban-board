import { useEffect, useState } from 'react';
import { useBoardStore } from '../store/useBoardStore';

interface CardModalProps {
  cardId: string;
  onClose: () => void;
}

export function CardModal({ cardId, onClose }: CardModalProps) {
  const card = useBoardStore((s) => s.cards[cardId]);
  const tags = useBoardStore((s) => s.tags);
  const updateCard = useBoardStore((s) => s.updateCard);
  const deleteCard = useBoardStore((s) => s.deleteCard);

  const [title, setTitle] = useState(card?.title ?? '');
  const [description, setDescription] = useState(card?.description ?? '');
  const [tagIds, setTagIds] = useState<string[]>(card?.tagIds ?? []);

  useEffect(() => {
    if (card) {
      setTitle(card.title);
      setDescription(card.description);
      setTagIds(card.tagIds);
    }
  }, [card]);

  if (!card) return null;

  const save = () => {
    updateCard(cardId, { title: title.trim() || card.title, description, tagIds });
    onClose();
  };

  const toggleTag = (tagId: string) => {
    setTagIds((prev) => (prev.includes(tagId) ? prev.filter((id) => id !== tagId) : [...prev, tagId]));
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 style={{ margin: 0, fontSize: 18 }}>Edit card</h2>
          <button type="button" className="icon-btn" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="modal-field">
          <label htmlFor="card-title">Title</label>
          <input id="card-title" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>

        <div className="modal-field">
          <label htmlFor="card-desc">Description</label>
          <textarea id="card-desc" value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>

        <div className="modal-field">
          <label>Tags</label>
          <div className="modal-tags">
            {Object.values(tags).map((tag) => (
              <span
                key={tag.id}
                role="button"
                tabIndex={0}
                className={`modal-tag-option${tagIds.includes(tag.id) ? ' selected' : ''}`}
                style={{ background: tag.color }}
                onClick={() => toggleTag(tag.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') toggleTag(tag.id);
                }}
              >
                {tag.name}
              </span>
            ))}
          </div>
        </div>

        <div className="modal-actions">
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => {
              if (confirm('Delete this card?')) {
                deleteCard(cardId);
                onClose();
              }
            }}
          >
            Delete card
          </button>
          <div className="modal-actions-right">
            <button type="button" className="btn" onClick={onClose}>
              Cancel
            </button>
            <button type="button" className="btn btn-primary" onClick={save}>
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
