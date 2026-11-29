import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  target: 'node20',
  platform: 'node',
  clean: true,
  // 共享包是 TypeScript 源码，打包进产物
  noExternal: ['@paperacess/shared'],
});
