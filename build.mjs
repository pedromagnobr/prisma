import { copyFileSync } from 'node:fs';
copyFileSync(new URL('./src/main.js', import.meta.url), new URL('./main.js', import.meta.url));
console.log('Prisma 1.1.0: main.js gerado.');
