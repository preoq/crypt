import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { colors, radius, toThemeCss } from './tokens';

describe('tokens', () => {
  it('seeds the CLAUDE.md palette', () => {
    expect(colors.paper).toBe('#F0E9DD');
    expect(colors.accent).toBe('#B5452E');
    expect(radius).toBe('0');
  });

  it('committed tokens.css is in sync with tokens.ts (run pnpm --filter @crypt/tokens build)', () => {
    const css = readFileSync(new URL('./tokens.css', import.meta.url), 'utf8');
    expect(css).toBe(toThemeCss());
  });
});
