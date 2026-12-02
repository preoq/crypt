export type TileSize = 'large' | 'medium' | 'small';

/** A crypt's Home tile size from its note count: 12 or more large, 9 to 11 medium, fewer small. */
export function tileSize(noteCount: number): TileSize {
  return noteCount >= 12 ? 'large' : noteCount >= 9 ? 'medium' : 'small';
}
