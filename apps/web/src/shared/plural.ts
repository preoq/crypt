/** "1 note", "9 notes". */
export const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;
