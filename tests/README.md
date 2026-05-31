# E2E 测试

基于 [Playwright](https://playwright.dev/) 的端到端测试，覆盖完整购买流程。

## 一次性安装

```bash
# 安装 Playwright + 浏览器引擎
npm install -D @playwright/test
npx playwright install
```

## 运行测试

```bash
# 跑所有测试（headless 默认无界面）
npx playwright test

# 只跑某个文件
npx playwright test tests/e2e/checkout.spec.ts

# 用 UI 模式调试（推荐第一次跑）
npx playwright test --ui

# 看上次的报告
npx playwright show-report

# 录制新测试（神器：边操作边生成代码）
npx playwright codegen http://localhost:3000
```

## 文件结构

```
tests/e2e/
├── home.spec.ts        # 首页搜索 + 分类筛选
├── cart.spec.ts        # 加购 + 数量调整 + 选中
├── checkout.spec.ts    # 完整下单流程
└── payment.spec.ts     # 支付 + 订单状态机
```

## 配置说明

`playwright.config.ts` 关键配置：
- **webServer**：自动起 `npm run dev`，测试结束自动关
- **mobile-chrome**：模拟 iPhone 13 视口（H5 项目主场景）
- **desktop-chrome**：兼容性兜底
- **trace: on-first-retry**：失败重试时录制完整操作 trace（神器）

## 失败时怎么调试

```bash
# 1. 看 HTML 报告（含截图、视频、错误堆栈）
npx playwright show-report

# 2. 看 trace（最强大的工具）
npx playwright show-trace trace.zip

# 3. 用 UI 模式重跑（可以单步执行）
npx playwright test --ui

# 4. 加 --headed 让浏览器显示出来观察
npx playwright test --headed
```

## CI 集成（GitHub Actions 示例）

```yaml
# .github/workflows/e2e.yml
on: [push, pull_request]
jobs:
  e2e:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20 }
      - run: npm ci
      - run: npx playwright install --with-deps
      - run: npx playwright test
      - uses: actions/upload-artifact@v4
        if: failure()
        with:
          name: playwright-report
          path: playwright-report/
```
