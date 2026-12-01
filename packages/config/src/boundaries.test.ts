import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, '../../..');
const fixtureDir = resolve(here, '../lint-fixtures');
const fixtures = readdirSync(fixtureDir).filter((f) => f.endsWith('.fixture.ts'));

/**
 * Each fixture is source text that is linted as if it lived at the path in its `lints-as`
 * header. Fixtures marked `expect: no-restricted-imports` are deliberately failing: they prove
 * the import-boundary rules in CLAUDE.md are enforced.
 */
describe('import boundaries', () => {
  const eslint = new ESLint({ cwd: repoRoot });

  it('has fixtures', () => {
    expect(fixtures.length).toBeGreaterThan(0);
  });

  it.each(fixtures)('%s', async (name) => {
    const code = readFileSync(join(fixtureDir, name), 'utf8');
    const target = /^\/\/ lints-as: (.+)$/m.exec(code)?.[1];
    const expected = /^\/\/ expect: (.+)$/m.exec(code)?.[1];
    expect(target).toBeTruthy();
    const [result] = await eslint.lintText(code, { filePath: join(repoRoot, target ?? '') });
    const ruleIds = (result?.messages ?? []).map((m) => m.ruleId);
    if (expected === 'none') {
      expect(ruleIds).not.toContain('no-restricted-imports');
    } else {
      expect(ruleIds).toContain(expected);
    }
  });
});
