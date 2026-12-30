import { copyFileSync } from 'node:fs';
import { build } from 'vite';

await build({
    build: {
        lib: {
            entry: 'src/index.ts',
            formats: ['es', 'cjs'],
            /**
             * Select the module extension.
             * @param format Output format.
             * @returns The entry file name.
             */
            fileName: (format) => (format === 'es' ? 'index.js' : 'index.cjs'),
        },
        rolldownOptions: { external: ['react', '@voidx.at/client'] },
    },
});

copyFileSync(new URL(import.meta.resolve('@voidx.at/client/style.css')), 'dist/style.css');
