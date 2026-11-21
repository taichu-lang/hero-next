"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { Turn } from "./type";

export interface TurnContextValue {
  turn: Turn;
  acceptedSources: string[];

  addAcceptedSource: (source: string) => void;
}

export const TurnContext = createContext<TurnContextValue | null>(null);

export function useTurnContext(): TurnContextValue {
  const ctx = useContext(TurnContext);
  if (!ctx) {
    throw new Error("useTurnContext must be used within a TurnContextProvider");
  }

  return ctx;
}

export function TurnContextProvider({ children, turn }: { children: React.ReactNode; turn: Turn }) {
  const turnMemo = useMemo(() => turn, [turn]);
  const [acceptedSources, setAcceptedSources] = useState<string[]>([]);

  const addAcceptedSource = useCallback((source: string) => {
    setAcceptedSources((prev) => {
      if (prev.includes(source)) {
        return prev;
      }

      return [...prev, source];
    });
  }, []);

  return (
    <TurnContext.Provider value={{ turn: turnMemo, acceptedSources, addAcceptedSource }}>
      {children}
    </TurnContext.Provider>
  );
}
