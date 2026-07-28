import { useEffect } from 'react';
import './App.css';
import { useBoardStore, selectActiveBoard } from './store/useBoardStore';
import { BoardSwitcher } from './components/BoardSwitcher';
import { ThemeToggle } from './components/ThemeToggle';
import { TagFilterBar } from './components/TagFilterBar';
import { BoardView } from './components/BoardView';

function App() {
  const theme = useBoardStore((s) => s.theme);
  const activeBoard = useBoardStore(selectActiveBoard);
  const renameBoard = useBoardStore((s) => s.renameBoard);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  return (
    <div className="app">
      <BoardSwitcher />

      <div className="main">
        <div className="topbar">
          {activeBoard ? (
            <input
              className="topbar-title-input"
              value={activeBoard.title}
              onChange={(e) => renameBoard(activeBoard.id, e.target.value)}
            />
          ) : (
            <h1 className="topbar-title">No board selected</h1>
          )}
          <div className="topbar-right">
            <ThemeToggle />
          </div>
        </div>

        {activeBoard && <TagFilterBar />}

        {activeBoard ? (
          <BoardView board={activeBoard} />
        ) : (
          <div className="empty-state">Create a board to get started.</div>
        )}
      </div>
    </div>
  );
}

export default App;
