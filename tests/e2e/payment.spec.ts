// tests/e2e/payment.spec.ts
// 完整支付 + 订单状态机
// ----------------------------------------------------

import { expect, test, type Page } from '@playwright/test';

/** 工具：从首页下一个单（返回订单详情页 URL） */
async function placeOrder(page: Page): Promise<string> {
  await page.goto('/');
  await page.getByRole('button', { name: '加入购物车' }).first().click();
  await page.goto('/checkout');
  await page.getByRole('button', { name: /提交订单/ }).click();
  await page.waitForURL(/\/order\/ORD/);
  return page.url();
}

test.describe('支付 + 状态机', () => {
  test.beforeEach(async ({ context }) => {
    await context.clearCookies();
    await context.addInitScript(() => {
      window.localStorage.removeItem('mall-cart-storage');
    });
  });

  test('完整支付：下单 → 支付宝支付 → 模拟完成 → 订单变已支付', async ({ page }) => {
    // === Step 1: 下单 ===
    await placeOrder(page);

    // === Step 2: 点"支付宝支付" ===
    await page.getByRole('button', { name: /支付宝支付/ }).click();

    // === Step 3: 进入支付页 ===
    await page.waitForURL(/\/payment\/ORD/);
    await expect(page.getByText('支付宝收银台')).toBeVisible();
    await expect(page.getByText('请使用支付宝')).toBeVisible({ timeout: 5000 });

    // === Step 4: 点"模拟支付完成" ===
    await page.getByRole('button', { name: /模拟支付完成/ }).click();

    // === Step 5: 看到支付成功并自动跳回订单详情 ===
    await expect(page.getByText('支付成功')).toBeVisible({ timeout: 5000 });
    await page.waitForURL(/\/order\/ORD/, { timeout: 8000 });
    await expect(page.getByText(/支付成功|待发货/)).toBeVisible();
  });

  test('订单状态机：取消订单', async ({ page }) => {
    await placeOrder(page);

    // 监听 confirm 弹窗，自动点确定
    page.on('dialog', (d) => d.accept());
    await page.getByRole('button', { name: '取消订单' }).click();

    // 状态变成已取消
    await expect(page.getByText('订单已取消')).toBeVisible({ timeout: 5000 });
  });

  test('完整状态流转：支付 → 发货 → 确认收货', async ({ page }) => {
    await placeOrder(page);

    // 1. 支付（用旧版 payOrder 走快速路径，跳过支付宝页）
    //    通过支付宝页完成
    await page.getByRole('button', { name: /支付宝支付/ }).click();
    await page.getByRole('button', { name: /模拟支付完成/ }).click();
    await page.waitForURL(/\/order\/ORD/);
    await expect(page.getByText(/支付成功|待发货/)).toBeVisible();

    // 2. 模拟发货
    await page.getByRole('button', { name: /模拟发货/ }).click();
    await expect(page.getByText('商品已发货')).toBeVisible();

    // 3. 确认收货
    page.on('dialog', (d) => d.accept());
    await page.getByRole('button', { name: '确认收货' }).click();
    await expect(page.getByText('交易完成')).toBeVisible();
  });

  test('订单列表 Tab 筛选', async ({ page }) => {
    await placeOrder(page);
    await page.goto('/me/orders');

    // 至少有 1 条待支付
    await expect(page.getByText(/待支付/).first()).toBeVisible();

    // 切到"已签收" tab，应该没有订单
    await page.getByRole('link', { name: /^已签收/ }).click();
    await page.waitForURL(/status=delivered/);
    await expect(page.getByText('暂无')).toBeVisible();
  });
});
