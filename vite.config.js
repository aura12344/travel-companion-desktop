import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// 渲染进程以 src/renderer 为根，构建产物输出到 src/renderer/dist
export default defineConfig({
  root: 'src/renderer',
  base: './',
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
});
