import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Card, Tag } from '../types';

interface CardItemProps {
  card: Card;
  tags: Tag[];
  onOpen: () => void;
}

export function CardItem({ card, tags, onOpen }: CardItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: card.id,
    data: { type: 'card', columnId: card.columnId },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`card${isDragging ? ' dragging' : ''}`}
      onClick={onOpen}
      {...attributes}
      {...listeners}
    >
      {tags.length > 0 && (
        <div className="card-tags">
          {tags.map((tag) => (
            <span key={tag.id} className="card-tag-dot" style={{ background: tag.color }}>
              {tag.name}
            </span>
          ))}
        </div>
      )}
      <div className="card-title">{card.title}</div>
      {card.description && <div className="card-description-preview">{card.description}</div>}
    </div>
  );
}
