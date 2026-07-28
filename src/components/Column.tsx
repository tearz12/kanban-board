import { useState } from 'react';
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Card, Column as ColumnType, Tag } from '../types';
import { CardItem } from './CardItem';
import { useBoardStore } from '../store/useBoardStore';

interface ColumnProps {
  column: ColumnType;
  cards: Card[];
  tags: Record<string, Tag>;
  onOpenCard: (cardId: string) => void;
}

export function Column({ column, cards, tags, onOpenCard }: ColumnProps) {
  const renameColumn = useBoardStore((s) => s.renameColumn);
  const deleteColumn = useBoardStore((s) => s.deleteColumn);
  const addCard = useBoardStore((s) => s.addCard);

  const [editingTitle, setEditingTitle] = useState(false);
  const [draftTitle, setDraftTitle] = useState(column.title);
  const [addingCard, setAddingCard] = useState(false);
  const [newCardTitle, setNewCardTitle] = useState('');

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: column.id,
    data: { type: 'column', columnId: column.id },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const commitTitle = () => {
    renameColumn(column.id, draftTitle);
    setEditingTitle(false);
  };

  const commitNewCard = () => {
    if (newCardTitle.trim()) {
      addCard(column.id, newCardTitle);
      setNewCardTitle('');
    }
    setAddingCard(false);
  };

  return (
    <div ref={setNodeRef} style={style} className="column">
      <div className="column-header" {...attributes} {...listeners}>
        {editingTitle ? (
          <input
            autoFocus
            value={draftTitle}
            onChange={(e) => setDraftTitle(e.target.value)}
            onBlur={commitTitle}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commitTitle();
              if (e.key === 'Escape') setEditingTitle(false);
            }}
          />
        ) : (
          <span className="column-title" onDoubleClick={() => setEditingTitle(true)}>
            {column.title}
          </span>
        )}
        <span className="column-count">{cards.length}</span>
        <button
          type="button"
          className="icon-btn"
          title="Rename column"
          onClick={() => setEditingTitle(true)}
        >
          ✎
        </button>
        <button
          type="button"
          className="icon-btn"
          title="Delete column"
          onClick={() => {
            if (confirm(`Delete column "${column.title}" and all its cards?`)) deleteColumn(column.id);
          }}
        >
          🗑
        </button>
      </div>

      <SortableContext items={column.cardOrder} strategy={verticalListSortingStrategy}>
        <div className="column-cards">
          {cards.map((card) => (
            <CardItem
              key={card.id}
              card={card}
              tags={card.tagIds.map((id) => tags[id]).filter((t): t is Tag => Boolean(t))}
              onOpen={() => onOpenCard(card.id)}
            />
          ))}
        </div>
      </SortableContext>

      <div className="column-footer">
        {addingCard ? (
          <div className="new-item-form">
            <textarea
              autoFocus
              placeholder="Card title"
              value={newCardTitle}
              onChange={(e) => setNewCardTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  commitNewCard();
                }
                if (e.key === 'Escape') setAddingCard(false);
              }}
            />
            <div className="new-item-form-actions">
              <button type="button" className="btn btn-primary" onClick={commitNewCard}>
                Add card
              </button>
              <button type="button" className="btn" onClick={() => setAddingCard(false)}>
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button type="button" className="add-card-btn" onClick={() => setAddingCard(true)}>
            + Add card
          </button>
        )}
      </div>
    </div>
  );
}
