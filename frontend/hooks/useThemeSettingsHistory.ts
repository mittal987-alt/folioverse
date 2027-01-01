"use client";

import { useCallback, useState } from "react";
import type { ThemeSettings } from "@/types/theme-customization";

interface HistoryState {
  past: ThemeSettings[];
  present: ThemeSettings;
  future: ThemeSettings[];
}

const HISTORY_LIMIT = 40;
const clone = (settings: ThemeSettings): ThemeSettings =>
  structuredClone(settings);

export function useThemeSettingsHistory(initial: ThemeSettings) {
  const [history, setHistory] = useState<HistoryState>(() => ({
    past: [],
    present: clone(initial),
    future: [],
  }));

  const update = useCallback((updater: (current: ThemeSettings) => ThemeSettings) => {
    setHistory((current) => ({
      past: [...current.past, current.present].slice(-HISTORY_LIMIT),
      present: updater(current.present),
      future: [],
    }));
  }, []);

  const replace = useCallback((settings: ThemeSettings) => {
    setHistory({ past: [], present: clone(settings), future: [] });
  }, []);

  const undo = useCallback(() => {
    setHistory((current) => {
      if (!current.past.length) return current;
      const previous = current.past[current.past.length - 1]!;
      return {
        past: current.past.slice(0, -1),
        present: previous,
        future: [current.present, ...current.future],
      };
    });
  }, []);

  const redo = useCallback(() => {
    setHistory((current) => {
      if (!current.future.length) return current;
      const next = current.future[0]!;
      return {
        past: [...current.past, current.present].slice(-HISTORY_LIMIT),
        present: next,
        future: current.future.slice(1),
      };
    });
  }, []);

  return {
    settings: history.present,
    update,
    replace,
    undo,
    redo,
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
  };
}
