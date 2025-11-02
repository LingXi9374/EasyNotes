import { useState, useCallback } from 'react';

export const useHistory = <T>(initialState: T) => {
  const [history, setHistory] = useState({
    past: [] as T[],
    present: initialState,
    future: [] as T[],
  });

  const canUndo = history.past.length > 0;
  const canRedo = history.future.length > 0;

  const undo = useCallback(() => {
    if (!canUndo) return;

    setHistory(currentHistory => {
      const {
        past,
        present,
        future
      } = currentHistory;
      const newPresent = past[past.length - 1];
      const newPast = past.slice(0, past.length - 1);
      const newFuture = [present, ...future];

      return {
        past: newPast,
        present: newPresent,
        future: newFuture,
      };
    });
  }, [canUndo]);

  const redo = useCallback(() => {
    if (!canRedo) return;

    setHistory(currentHistory => {
      const {
        past,
        present,
        future
      } = currentHistory;
      const newPresent = future[0];
      const newFuture = future.slice(1);
      const newPast = [...past, present];

      return {
        past: newPast,
        present: newPresent,
        future: newFuture,
      };
    });
  }, [canRedo]);

  const set = useCallback((newState: T) => {
    setHistory(currentHistory => {
        if (JSON.stringify(newState) === JSON.stringify(currentHistory.present)) {
            return currentHistory;
        }
        return {
            past: [...currentHistory.past, currentHistory.present],
            present: newState,
            future: [],
        }
    });
  }, []);

  return {
    state: history.present,
    set,
    undo,
    redo,
    canUndo,
    canRedo,
  };
};
