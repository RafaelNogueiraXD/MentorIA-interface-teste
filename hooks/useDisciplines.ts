"use client";

import { useCallback, useEffect, useState } from "react";
import { normalizeDisciplineCode } from "@/lib/discipline";

const STORAGE_KEY = "rag-disciplines";

export function useDisciplines() {
  const [disciplines, setDisciplines] = useState<string[]>([]);

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return;
    }

    try {
      const parsed = JSON.parse(stored) as unknown;
      if (Array.isArray(parsed)) {
        setDisciplines(
          parsed
            .map((item) => normalizeDisciplineCode(String(item)))
            .filter((item) => item.length > 0),
        );
      }
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const addDiscipline = useCallback((disciplineCode: string) => {
    const normalized = normalizeDisciplineCode(disciplineCode);
    if (!normalized) {
      return;
    }

    setDisciplines((prev) => {
      if (prev.includes(normalized)) {
        return prev;
      }

      const next = [...prev, normalized].sort((a, b) => a.localeCompare(b));
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  return { disciplines, addDiscipline };
}
