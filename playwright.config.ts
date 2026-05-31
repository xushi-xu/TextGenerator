// playwright.config.ts
// Playwright 全局配置
// ----------------------------------------------------
// 关键配置说明：
// 1. webServer: 自动起 dev server，测试结束自动关
//    → 不用手动开 npm run dev 再跑测试
// 2. projects: 模拟移动端（H5 项目核心场景）+ 桌面（兼容性兜底）
// 3. retries: CI 上失败重试 2 次（容忍偶发的 flakiness）
// 4. reporter: html → 失败时自动生成可视化报告，含截图、视频、trace
// ----------------------------------------------------

import { defineConfig, devices } from '@playwright/test';

const isCI = !!process.env.CI;

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,           // 测试并行执行（多个文件同时跑）
  forbidOnly: isCI,              // CI 上不允许 .only（防止误提交）
  retries: isCI ? 2 : 0,         // CI 失败重试 2 次
  workers: isCI ? 2 : undefined, // 本地用所有 CPU，CI 限制并发
  reporter: 'html',
  timeout: 30_000,               // 单个测试最长 30 秒

  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',     // 重试时录制完整操作 trace（神器）
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    {
      name: 'mobile-chrome',
      use: { ...devices['iPhone 13'] }, // H5 项目优先测移动端
    },
    {
      name: 'desktop-chrome',
      use: { ...devices['Desktop Chrome'] },
    },
  ],

  // 自动启动 dev server（测试前等待 ready，测试后自动关）
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !isCI,  // 本地若已开 dev server 就复用
    timeout: 120_000,
  },
});
