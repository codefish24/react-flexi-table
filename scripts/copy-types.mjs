// Copies the hand-written TypeScript definitions into dist so consumers get
// typed props. Rollup does not emit .d.ts on its own.
import { copyFileSync, mkdirSync } from 'node:fs';

mkdirSync('dist', { recursive: true });
copyFileSync('src/index.d.ts', 'dist/index.d.ts');
console.log('Copied src/index.d.ts → dist/index.d.ts');
