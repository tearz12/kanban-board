import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Board, Card, Column, Tag, Theme } from '../types';

const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

const DEFAULT_TAGS: Tag[] = [
  { id: 'tag-bug', name: 'Bug', color: '#e5484d' },
  { id: 'tag-feature', name: 'Feature', color: '#30a46c' },
  { id: 'tag-urgent', name: 'Urgent', color: '#f76b15' },
  { id: 'tag-docs', name: 'Docs', color: '#0091ff' },
  { id: 'tag-design', name: 'Design', color: '#8e4ec6' },
];

function makeDefaultBoard(): {
  board: Board;
  columns: Record<string, Column>;
  cards: Record<string, Card>;
} {
  const boardId = uid();
  const colTodoId = uid();
  const colDoingId = uid();
  const colDoneId = uid();
  const card1 = uid();
  const card2 = uid();

  const columns: Record<string, Column> = {
    [colTodoId]: { id: colTodoId, boardId, title: 'To Do', cardOrder: [card1, card2] },
    [colDoingId]: { id: colDoingId, boardId, title: 'In Progress', cardOrder: [] },
    [colDoneId]: { id: colDoneId, boardId, title: 'Done', cardOrder: [] },
  };

  const cards: Record<string, Card> = {
    [card1]: {
      id: card1,
      columnId: colTodoId,
      title: 'Welcome to your Kanban board',
      description: 'Drag me to another column, or click to edit.',
      tagIds: ['tag-feature'],
    },
    [card2]: {
      id: card2,
      columnId: colTodoId,
      title: 'Try creating a new card',
      description: 'Use the "+ Add card" button at the bottom of a column.',
      tagIds: ['tag-docs'],
    },
  };

  const board: Board = {
    id: boardId,
    title: 'My First Board',
    columnOrder: [colTodoId, colDoingId, colDoneId],
  };

  return { board, columns, cards };
}

interface BoardState {
  boards: Record<string, Board>;
  boardOrder: string[];
  columns: Record<string, Column>;
  cards: Record<string, Card>;
  tags: Record<string, Tag>;
  activeBoardId: string | null;
  activeTagFilters: string[];
  theme: Theme;

  addBoard: (title: string) => void;
  renameBoard: (boardId: string, title: string) => void;
  deleteBoard: (boardId: string) => void;
  setActiveBoard: (boardId: string) => void;

  addColumn: (boardId: string, title: string) => void;
  renameColumn: (columnId: string, title: string) => void;
  deleteColumn: (columnId: string) => void;
  reorderColumns: (boardId: string, newOrder: string[]) => void;

  addCard: (columnId: string, title: string) => void;
  updateCard: (cardId: string, updates: Partial<Pick<Card, 'title' | 'description' | 'tagIds'>>) => void;
  deleteCard: (cardId: string) => void;
  moveCard: (cardId: string, toColumnId: string, toIndex: number) => void;
  reorderCardsInColumn: (columnId: string, newOrder: string[]) => void;

  addTag: (name: string, color: string) => void;
  updateTag: (tagId: string, updates: Partial<Pick<Tag, 'name' | 'color'>>) => void;
  deleteTag: (tagId: string) => void;
  toggleTagFilter: (tagId: string) => void;
  clearTagFilters: () => void;

  toggleTheme: () => void;
}

function buildInitialState() {
  const { board, columns, cards } = makeDefaultBoard();
  return {
    boards: { [board.id]: board },
    boardOrder: [board.id],
    columns,
    cards,
    tags: Object.fromEntries(DEFAULT_TAGS.map((t) => [t.id, t])),
    activeBoardId: board.id,
    activeTagFilters: [] as string[],
    theme: 'light' as Theme,
  };
}

export const useBoardStore = create<BoardState>()(
  persist(
    (set) => ({
      ...buildInitialState(),

      addBoard: (title) =>
        set((state) => {
          const id = uid();
          const colId = uid();
          const newColumn: Column = { id: colId, boardId: id, title: 'To Do', cardOrder: [] };
          const newBoard: Board = { id, title: title.trim() || 'Untitled Board', columnOrder: [colId] };
          return {
            boards: { ...state.boards, [id]: newBoard },
            boardOrder: [...state.boardOrder, id],
            columns: { ...state.columns, [colId]: newColumn },
            activeBoardId: id,
          };
        }),

      renameBoard: (boardId, title) =>
        set((state) => {
          const board = state.boards[boardId];
          if (!board) return state;
          return { boards: { ...state.boards, [boardId]: { ...board, title: title.trim() || board.title } } };
        }),

      deleteBoard: (boardId) =>
        set((state) => {
          const board = state.boards[boardId];
          if (!board) return state;
          const columns = { ...state.columns };
          const cards = { ...state.cards };
          for (const colId of board.columnOrder) {
            const col = columns[colId];
            if (col) {
              for (const cardId of col.cardOrder) delete cards[cardId];
            }
            delete columns[colId];
          }
          const boards = { ...state.boards };
          delete boards[boardId];
          const boardOrder = state.boardOrder.filter((id) => id !== boardId);
          const activeBoardId = state.activeBoardId === boardId ? boardOrder[0] ?? null : state.activeBoardId;
          return { boards, boardOrder, columns, cards, activeBoardId };
        }),

      setActiveBoard: (boardId) => set({ activeBoardId: boardId }),

      addColumn: (boardId, title) =>
        set((state) => {
          const board = state.boards[boardId];
          if (!board) return state;
          const id = uid();
          const column: Column = { id, boardId, title: title.trim() || 'Untitled', cardOrder: [] };
          return {
            columns: { ...state.columns, [id]: column },
            boards: { ...state.boards, [boardId]: { ...board, columnOrder: [...board.columnOrder, id] } },
          };
        }),

      renameColumn: (columnId, title) =>
        set((state) => {
          const column = state.columns[columnId];
          if (!column) return state;
          return { columns: { ...state.columns, [columnId]: { ...column, title: title.trim() || column.title } } };
        }),

      deleteColumn: (columnId) =>
        set((state) => {
          const column = state.columns[columnId];
          if (!column) return state;
          const board = state.boards[column.boardId];
          const cards = { ...state.cards };
          for (const cardId of column.cardOrder) delete cards[cardId];
          const columns = { ...state.columns };
          delete columns[columnId];
          const boards = board
            ? {
                ...state.boards,
                [board.id]: { ...board, columnOrder: board.columnOrder.filter((id) => id !== columnId) },
              }
            : state.boards;
          return { columns, cards, boards };
        }),

      reorderColumns: (boardId, newOrder) =>
        set((state) => {
          const board = state.boards[boardId];
          if (!board) return state;
          return { boards: { ...state.boards, [boardId]: { ...board, columnOrder: newOrder } } };
        }),

      addCard: (columnId, title) =>
        set((state) => {
          const column = state.columns[columnId];
          if (!column) return state;
          const id = uid();
          const card: Card = { id, columnId, title: title.trim() || 'Untitled card', description: '', tagIds: [] };
          return {
            cards: { ...state.cards, [id]: card },
            columns: { ...state.columns, [columnId]: { ...column, cardOrder: [...column.cardOrder, id] } },
          };
        }),

      updateCard: (cardId, updates) =>
        set((state) => {
          const card = state.cards[cardId];
          if (!card) return state;
          return { cards: { ...state.cards, [cardId]: { ...card, ...updates } } };
        }),

      deleteCard: (cardId) =>
        set((state) => {
          const card = state.cards[cardId];
          if (!card) return state;
          const column = state.columns[card.columnId];
          const cards = { ...state.cards };
          delete cards[cardId];
          const columns = column
            ? {
                ...state.columns,
                [column.id]: { ...column, cardOrder: column.cardOrder.filter((id) => id !== cardId) },
              }
            : state.columns;
          return { cards, columns };
        }),

      moveCard: (cardId, toColumnId, toIndex) =>
        set((state) => {
          const card = state.cards[cardId];
          const toColumn = state.columns[toColumnId];
          if (!card || !toColumn) return state;
          const fromColumn = state.columns[card.columnId];
          const columns = { ...state.columns };

          if (fromColumn && fromColumn.id !== toColumnId) {
            columns[fromColumn.id] = {
              ...fromColumn,
              cardOrder: fromColumn.cardOrder.filter((id) => id !== cardId),
            };
          }

          const destExisting = columns[toColumnId] ?? toColumn;
          const withoutCard = destExisting.cardOrder.filter((id) => id !== cardId);
          const clampedIndex = Math.max(0, Math.min(toIndex, withoutCard.length));
          const newOrder = [...withoutCard.slice(0, clampedIndex), cardId, ...withoutCard.slice(clampedIndex)];
          columns[toColumnId] = { ...destExisting, cardOrder: newOrder };

          const cards = { ...state.cards, [cardId]: { ...card, columnId: toColumnId } };
          return { columns, cards };
        }),

      reorderCardsInColumn: (columnId, newOrder) =>
        set((state) => {
          const column = state.columns[columnId];
          if (!column) return state;
          return { columns: { ...state.columns, [columnId]: { ...column, cardOrder: newOrder } } };
        }),

      addTag: (name, color) =>
        set((state) => {
          const id = uid();
          return { tags: { ...state.tags, [id]: { id, name: name.trim() || 'Tag', color } } };
        }),

      updateTag: (tagId, updates) =>
        set((state) => {
          const tag = state.tags[tagId];
          if (!tag) return state;
          return { tags: { ...state.tags, [tagId]: { ...tag, ...updates } } };
        }),

      deleteTag: (tagId) =>
        set((state) => {
          const tags = { ...state.tags };
          delete tags[tagId];
          const cards = Object.fromEntries(
            Object.entries(state.cards).map(([id, c]) => [id, { ...c, tagIds: c.tagIds.filter((t) => t !== tagId) }]),
          );
          return { tags, cards, activeTagFilters: state.activeTagFilters.filter((t) => t !== tagId) };
        }),

      toggleTagFilter: (tagId) =>
        set((state) => ({
          activeTagFilters: state.activeTagFilters.includes(tagId)
            ? state.activeTagFilters.filter((t) => t !== tagId)
            : [...state.activeTagFilters, tagId],
        })),

      clearTagFilters: () => set({ activeTagFilters: [] }),

      toggleTheme: () => set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),
    }),
    {
      name: 'kanban-storage',
    },
  ),
);

export const selectActiveBoard = (state: BoardState): Board | null =>
  state.activeBoardId ? state.boards[state.activeBoardId] ?? null : null;

export type { BoardState };
export { uid };
