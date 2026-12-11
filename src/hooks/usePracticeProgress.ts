"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
import type { SubjectId } from "@/data/curriculum";
import type { ExtractedProblem } from "@/types/lesson-content";

export interface AnswerCheckState {
  input: string;
  isCorrect: boolean | null;
}

export type CheckedAnswersMap = Record<string, AnswerCheckState>;

const PRACTICE_SYNC_EVENT = "scitutor-practice-sync";
const EMPTY_ANSWERS: CheckedAnswersMap = {};
const snapshotCache = new Map<
  string,
  { raw: string | null; parsed: CheckedAnswersMap }
>();

function readSnapshot(storageKey: string): CheckedAnswersMap {
  if (typeof window === "undefined") {
    return EMPTY_ANSWERS;
  }

  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(storageKey);
  } catch {
    return EMPTY_ANSWERS;
  }

  const cached = snapshotCache.get(storageKey);
  if (cached && cached.raw === raw) {
    return cached.parsed;
  }

  if (!raw) {
    snapshotCache.set(storageKey, { raw: null, parsed: EMPTY_ANSWERS });
    return EMPTY_ANSWERS;
  }

  try {
    const parsedJson = JSON.parse(raw) as unknown;
    const parsed =
      parsedJson && typeof parsedJson === "object" && !Array.isArray(parsedJson)
        ? (parsedJson as CheckedAnswersMap)
        : EMPTY_ANSWERS;
    snapshotCache.set(storageKey, { raw, parsed });
    return parsed;
  } catch {
    snapshotCache.set(storageKey, { raw, parsed: EMPTY_ANSWERS });
    return EMPTY_ANSWERS;
  }
}

function writeSnapshot(storageKey: string, next: CheckedAnswersMap) {
  if (typeof window === "undefined") return;
  try {
    const raw = JSON.stringify(next);
    window.localStorage.setItem(storageKey, raw);
    snapshotCache.set(storageKey, { raw, parsed: next });
    window.dispatchEvent(
      new CustomEvent(PRACTICE_SYNC_EVENT, { detail: storageKey })
    );
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}

export function usePracticeProgress(subjectId: SubjectId, lessonSlug: string) {
  const storageKey = `scitutor:practice:${subjectId}:${lessonSlug}`;
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      if (typeof window === "undefined") {
        return () => {};
      }
      const handleStorage = (e: StorageEvent) => {
        if (e.key === null || e.key === storageKey) {
          onStoreChange();
        }
      };
      const handleLocalSync = (e: Event) => {
        const custom = e as CustomEvent<string>;
        if (!custom.detail || custom.detail === storageKey) {
          onStoreChange();
        }
      };
      window.addEventListener("storage", handleStorage);
      window.addEventListener(PRACTICE_SYNC_EVENT, handleLocalSync);
      return () => {
        window.removeEventListener("storage", handleStorage);
        window.removeEventListener(PRACTICE_SYNC_EVENT, handleLocalSync);
      };
    },
    [storageKey]
  );

  const getSnapshot = useCallback(
    () => readSnapshot(storageKey),
    [storageKey]
  );

  const checkedAnswers = useSyncExternalStore(
    subscribe,
    getSnapshot,
    () => EMPTY_ANSWERS
  );

  const setAnswerInput = useCallback(
    (problemId: string, input: string) => {
      const current = readSnapshot(storageKey);
      writeSnapshot(storageKey, {
        ...current,
        [problemId]: { input, isCorrect: null },
      });
    },
    [storageKey]
  );

  const checkNumericAnswer = useCallback(
    (problem: ExtractedProblem) => {
      if (typeof problem.expectedAnswer !== "number") return;
      const current = readSnapshot(storageKey);
      const raw = current[problem.id]?.input ?? "";
      const parsed = Number.parseFloat(raw.replace(/,/g, "").trim());

      if (Number.isNaN(parsed)) {
        writeSnapshot(storageKey, {
          ...current,
          [problem.id]: { input: raw, isCorrect: false },
        });
        return;
      }

      const expected = problem.expectedAnswer;
      const tolerance = Math.max(0.02, Math.abs(expected) * 0.02);
      const isCorrect = Math.abs(parsed - expected) <= tolerance;

      writeSnapshot(storageKey, {
        ...current,
        [problem.id]: { input: raw, isCorrect },
      });
    },
    [storageKey]
  );

  const toggleReveal = useCallback((problemId: string) => {
    setRevealedIds((prev) => ({ ...prev, [problemId]: !prev[problemId] }));
  }, []);

  const setAllRevealed = useCallback(
    (problemIds: string[], revealed: boolean) => {
      setRevealedIds((prev) => {
        const next = { ...prev };
        for (const id of problemIds) {
          next[id] = revealed;
        }
        return next;
      });
    },
    []
  );

  const resetProblems = useCallback(
    (problemIds: string[]) => {
      const idSet = new Set(problemIds);
      const current = readSnapshot(storageKey);
      const nextAnswers: CheckedAnswersMap = {};
      for (const [id, val] of Object.entries(current)) {
        if (!idSet.has(id)) {
          nextAnswers[id] = val;
        }
      }
      writeSnapshot(storageKey, nextAnswers);

      setRevealedIds((prev) => {
        const nextRevealed = { ...prev };
        for (const id of problemIds) {
          delete nextRevealed[id];
        }
        return nextRevealed;
      });
    },
    [storageKey]
  );

  const getSummary = useCallback(
    (problems: ExtractedProblem[]) => {
      const numericProblems = problems.filter(
        (p) => typeof p.expectedAnswer === "number"
      );
      let correct = 0;
      let attempted = 0;
      for (const p of numericProblems) {
        const state = checkedAnswers[p.id];
        if (state && state.isCorrect !== null) {
          attempted += 1;
          if (state.isCorrect) correct += 1;
        }
      }
      return {
        totalNumeric: numericProblems.length,
        correct,
        attempted,
      };
    },
    [checkedAnswers]
  );

  return {
    checkedAnswers,
    revealedIds,
    setAnswerInput,
    checkNumericAnswer,
    toggleReveal,
    setAllRevealed,
    resetProblems,
    getSummary,
  };
}
