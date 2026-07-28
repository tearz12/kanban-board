import { useState } from 'react';
import { useBoardStore } from '../store/useBoardStore';

export function BoardSwitcher() {
  const boardOrder = useBoardStore((s) => s.boardOrder);
  const boards = useBoardStore((s) => s.boards);
  const activeBoardId = useBoardStore((s) => s.activeBoardId);
  const setActiveBoard = useBoardStore((s) => s.setActiveBoard);
  const addBoard = useBoardStore((s) => s.addBoard);
  const renameBoard = useBoardStore((s) => s.renameBoard);
  const deleteBoard = useBoardStore((s) => s.deleteBoard);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState('');
  const [creating, setCreating] = useState(false);
  const [newTitle, setNewTitle] = useState('');

  const startEditing = (boardId: string, title: string) => {
    setEditingId(boardId);
    setDraftTitle(title);
  };

  const commitEdit = () => {
    if (editingId) renameBoard(editingId, draftTitle);
    setEditingId(null);
  };

  const commitCreate = () => {
    if (newTitle.trim()) addBoard(newTitle);
    setNewTitle('');
    setCreating(false);
  };

  return (
    <div className="sidebar">
      <div>
        <p className="sidebar-title">Boards</p>
        <ul className="board-list">
          {boardOrder.map((boardId) => {
            const board = boards[boardId];
            if (!board) return null;
            const isActive = boardId === activeBoardId;
            const isEditing = editingId === boardId;
            return (
              <li key={boardId} className={`board-list-item${isActive ? ' active' : ''}`}>
                {isEditing ? (
                  <input
                    autoFocus
                    value={draftTitle}
                    onChange={(e) => setDraftTitle(e.target.value)}
                    onBlur={commitEdit}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') commitEdit();
                      if (e.key === 'Escape') setEditingId(null);
                    }}
                  />
                ) : (
                  <button type="button" className="board-select" onClick={() => setActiveBoard(boardId)}>
                    {board.title}
                  </button>
                )}
                {!isEditing && (
                  <>
                    <button
                      type="button"
                      className="icon-btn"
                      title="Rename board"
                      onClick={() => startEditing(boardId, board.title)}
                    >
                      ✎
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      title="Delete board"
                      onClick={() => {
                        if (confirm(`Delete board "${board.title}"? This cannot be undone.`)) {
                          deleteBoard(boardId);
                        }
                      }}
                    >
                      🗑
                    </button>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      <div className="sidebar-actions">
        {creating ? (
          <div className="new-item-form">
            <input
              autoFocus
              placeholder="Board name"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitCreate();
                if (e.key === 'Escape') setCreating(false);
              }}
            />
            <div className="new-item-form-actions">
              <button type="button" className="btn btn-primary" onClick={commitCreate}>
                Add
              </button>
              <button type="button" className="btn" onClick={() => setCreating(false)}>
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button type="button" className="add-board-btn" onClick={() => setCreating(true)}>
            + New board
          </button>
        )}
      </div>
    </div>
  );
}
