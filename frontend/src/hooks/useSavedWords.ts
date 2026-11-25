'use client';

import { useCallback, useEffect, useState } from 'react';
import { vocabApi } from '@/services/vocabApi';

const MAX_LOOKUP = 100;

/** Which words are in "Sổ tay", with optimistic toggling for the star button. */
export function useSavedWords() {
  const [saved, setSaved] = useState<Set<number>>(new Set());

  useEffect(() => {
    vocabApi
      .savedWords(0, MAX_LOOKUP)
      .then((page) => setSaved(new Set(page.content.map((w) => w.id))))
      .catch(() => undefined);
  }, []);

  const toggle = useCallback(
    (wordId: number) => {
      const wasSaved = saved.has(wordId);
      const flip = (set: Set<number>, add: boolean) => {
        const next = new Set(set);
        if (add) next.add(wordId);
        else next.delete(wordId);
        return next;
      };
      setSaved((s) => flip(s, !wasSaved));
      (wasSaved ? vocabApi.removeSavedWord(wordId) : vocabApi.saveWord(wordId)).catch(() => setSaved((s) => flip(s, wasSaved)));
    },
    [saved],
  );

  return { isSaved: (wordId: number) => saved.has(wordId), toggle };
}
