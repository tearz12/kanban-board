import { useState } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { SortableContext, arrayMove, horizontalListSortingStrategy } from '@dnd-kit/sortable';
import { useBoardStore } from '../store/useBoardStore';
import type { Board, Card, Tag } from '../types';
import { Column } from './Column';
import { CardModal } from './CardModal';

interface BoardViewProps {
  board: Board;
}

interface DragData {
  type: 'card' | 'column';
  columnId?: string;
}

function cardMatchesFilter(card: Card, activeTagFilters: string[]): boolean {
  if (activeTagFilters.length === 0) return true;
  return card.tagIds.some((tagId) => activeTagFilters.includes(tagId));
}

export function BoardView({ board }: BoardViewProps) {
  const columns = useBoardStore((s) => s.columns);
  const cards = useBoardStore((s) => s.cards);
  const tags = useBoardStore((s) => s.tags);
  const activeTagFilters = useBoardStore((s) => s.activeTagFilters);
  const reorderColumns = useBoardStore((s) => s.reorderColumns);
  const reorderCardsInColumn = useBoardStore((s) => s.reorderCardsInColumn);
  const moveCard = useBoardStore((s) => s.moveCard);
  const addColumn = useBoardStore((s) => s.addColumn);

  const [openCardId, setOpenCardId] = useState<string | null>(null);
  const [activeDrag, setActiveDrag] = useState<{ type: 'card' | 'column'; id: string } | null>(null);
  const [addingColumn, setAddingColumn] = useState(false);
  const [newColumnTitle, setNewColumnTitle] = useState('');

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const boardColumns = board.columnOrder
    .map((id) => columns[id])
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  const handleDragStart = (event: DragStartEvent) => {
    const data = event.active.data.current as DragData | undefined;
    if (!data) return;
    setActiveDrag({ type: data.type, id: event.active.id as string });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveDrag(null);
    if (!over) return;

    const activeData = active.data.current as DragData | undefined;
    const overData = over.data.current as DragData | undefined;
    if (!activeData) return;

    if (activeData.type === 'column') {
      if (active.id === over.id) return;
      const oldIndex = board.columnOrder.indexOf(active.id as string);
      const newIndex = board.columnOrder.indexOf(over.id as string);
      if (oldIndex === -1 || newIndex === -1) return;
      reorderColumns(board.id, arrayMove(board.columnOrder, oldIndex, newIndex));
      return;
    }

    if (activeData.type === 'card') {
      const cardId = active.id as string;
      const fromColumnId = activeData.columnId;
      if (!fromColumnId) return;

      const toColumnId = overData?.columnId ?? (overData?.type === 'column' ? (over.id as string) : fromColumnId);
      const toColumn = columns[toColumnId];
      if (!toColumn) return;

      if (overData?.type === 'card') {
        const overIndex = toColumn.cardOrder.indexOf(over.id as string);
        if (fromColumnId === toColumnId) {
          const oldIndex = toColumn.cardOrder.indexOf(cardId);
          if (oldIndex === -1 || overIndex === -1 || oldIndex === overIndex) return;
          reorderCardsInColumn(toColumnId, arrayMove(toColumn.cardOrder, oldIndex, overIndex));
        } else {
          moveCard(cardId, toColumnId, overIndex === -1 ? toColumn.cardOrder.length : overIndex);
        }
      } else {
        moveCard(cardId, toColumnId, toColumn.cardOrder.length);
      }
    }
  };

  const commitNewColumn = () => {
    if (newColumnTitle.trim()) addColumn(board.id, newColumnTitle);
    setNewColumnTitle('');
    setAddingColumn(false);
  };

  const activeCard = activeDrag?.type === 'card' ? cards[activeDrag.id] : null;
  const activeColumn = activeDrag?.type === 'column' ? columns[activeDrag.id] : null;

  const tagsFor = (card: Card): Tag[] => card.tagIds.map((id) => tags[id]).filter((t): t is Tag => Boolean(t));

  return (
    <div className="board-scroll">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={() => setActiveDrag(null)}
      >
        <SortableContext items={board.columnOrder} strategy={horizontalListSortingStrategy}>
          <div className="board-columns">
            {boardColumns.map((column) => {
              const visibleCards = column.cardOrder
                .map((id) => cards[id])
                .filter((c): c is Card => Boolean(c))
                .filter((c) => cardMatchesFilter(c, activeTagFilters));
              return (
                <Column
                  key={column.id}
                  column={column}
                  cards={visibleCards}
                  tags={tags}
                  onOpenCard={(cardId) => setOpenCardId(cardId)}
                />
              );
            })}

            <div className="add-column-column">
              {addingColumn ? (
                <div className="new-item-form">
                  <input
                    autoFocus
                    placeholder="Column name"
                    value={newColumnTitle}
                    onChange={(e) => setNewColumnTitle(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') commitNewColumn();
                      if (e.key === 'Escape') setAddingColumn(false);
                    }}
                  />
                  <div className="new-item-form-actions">
                    <button type="button" className="btn btn-primary" onClick={commitNewColumn}>
                      Add column
                    </button>
                    <button type="button" className="btn" onClick={() => setAddingColumn(false)}>
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <button type="button" className="add-column-btn" onClick={() => setAddingColumn(true)}>
                  + Add column
                </button>
              )}
            </div>
          </div>
        </SortableContext>

        <DragOverlay>
          {activeCard ? (
            <div className="card card-overlay">
              {tagsFor(activeCard).length > 0 && (
                <div className="card-tags">
                  {tagsFor(activeCard).map((tag) => (
                    <span key={tag.id} className="card-tag-dot" style={{ background: tag.color }}>
                      {tag.name}
                    </span>
                  ))}
                </div>
              )}
              <div className="card-title">{activeCard.title}</div>
            </div>
          ) : null}
          {activeColumn ? (
            <div className="column" style={{ opacity: 0.85 }}>
              <div className="column-header">
                <span className="column-title">{activeColumn.title}</span>
              </div>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {openCardId && cards[openCardId] && (
        <CardModal cardId={openCardId} onClose={() => setOpenCardId(null)} />
      )}
    </div>
  );
}
