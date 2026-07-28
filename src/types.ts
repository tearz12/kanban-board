export type Theme = 'light' | 'dark';

export interface Tag {
  id: string;
  name: string;
  color: string;
}

export interface Card {
  id: string;
  columnId: string;
  title: string;
  description: string;
  tagIds: string[];
}

export interface Column {
  id: string;
  boardId: string;
  title: string;
  cardOrder: string[];
}

export interface Board {
  id: string;
  title: string;
  columnOrder: string[];
}
