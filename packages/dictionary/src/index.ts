/** Normalises a looked-up word. Lemmatisation arrives with the dictionary feature. */
export function normalizeWord(word: string): string {
  return word.trim().toLowerCase();
}
