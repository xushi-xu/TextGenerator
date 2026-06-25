// vitest.config.ts
// 单元测试配置 - 仅覆盖纯逻辑层（状态机 / 领域函数）
// ----------------------------------------------------
// - include 限定在 tests/unit，避免和 Playwright 的 tests/e2e 冲突
// - alias 复刻 tsconfig 的 '@/*' → 项目根，让测试能 import '@/lib/...'
// - environment: node，因为被测函数不依赖浏览器
// ----------------------------------------------------

import { defineConfig } from 'vitest/config';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('.', import.meta.url)),
    },
  },
  test: {
    include: ['tests/unit/**/*.test.ts'],
    environment: 'node',
  },
});
