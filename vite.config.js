import { resolve } from 'path';
export default { base: './', build: { outDir: 'docs', emptyOutDir: true, chunkSizeWarningLimit: 2000, rollupOptions: { input: { main: resolve(__dirname, 'index.html'), guion: resolve(__dirname, 'guion.html') } } } };
