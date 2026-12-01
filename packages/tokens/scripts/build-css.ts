import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { toThemeCss } from '../src/tokens';

writeFileSync(fileURLToPath(new URL('../src/tokens.css', import.meta.url)), toThemeCss());
console.log('tokens.css written');
