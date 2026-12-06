import { copyFileSync, existsSync, readFileSync } from 'node:fs';
import { Script } from 'node:vm';
const source = new URL('./src/main.js', import.meta.url);
const target = new URL('./main.js', import.meta.url);
if (existsSync(source)) copyFileSync(source, target);
new Script(readFileSync(target, 'utf8'), { filename: 'main.js' });
console.log('Prisma 1.1.2: main.js validado.');
