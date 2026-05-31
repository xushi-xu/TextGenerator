// tests/e2e/checkout.spec.ts
// 完整下单流程：加购 → 结算 → 填地址 → 提交订单 → 看成功页
// ----------------------------------------------------

import { expect, test } from '@playwright/test';

test.describe('下单流程', () => {
  test.beforeEach(async ({ context }) => {
    await context.clearCookies();
    await context.addInitScript(() => {
      window.localStorage.removeItem('mall-cart-storage');
    });
  });

  test('完整下单：首页 → 加购 → 结算 → 提交 → 看到成功页', async ({ page }) => {
    // === Step 1: 加购两件商品 ===
    await page.goto('/');
    await page.getByRole('button', { name: '加入购物车' }).first().click();
    await page.getByRole('button', { name: '加入购物车' }).nth(1).click();

    // === Step 2: 进购物车 ===
    await page.goto('/cart');
    await expect(page.getByRole('button', { name: /结算/ })).toBeVisible();

    // === Step 3: 点结算进入 /checkout ===
    await page.getByRole('button', { name: /^结算/ }).click();
    await expect(page).toHaveURL('/checkout');

    // === Step 4: 校验确认订单页有商品列表 ===
    await expect(page.getByText('收货地址')).toBeVisible();
    await expect(page.getByText('商品清单')).toBeVisible();

    // 默认地址已预填，直接提交
    await page.getByRole('button', { name: /提交订单/ }).click();

    // === Step 5: 跳转订单详情页 + 看到成功提示 ===
    await page.waitForURL(/\/order\/ORD/, { timeout: 5000 });
    await expect(page.getByText(/等待付款|订单已提交/)).toBeVisible();
    await expect(page.getByText('订单号')).toBeVisible();
  });

  test('未填手机号或填错 → Server Action 返回错误', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: '加入购物车' }).first().click();
    await page.goto('/checkout');

    // 把手机号清空再填一个非法的
    const phoneInput = page.getByPlaceholder(/手机号/);
    await phoneInput.fill('12345');

    // 监听 alert / 红字错误（Server Action 校验失败）
    await page.getByRole('button', { name: /提交订单/ }).click();
    await expect(page.getByText(/手机号格式不正确/)).toBeVisible();
  });

  test('购物车空 → 进 checkout 显示空状态', async ({ page }) => {
    await page.goto('/checkout');
    await expect(page.getByText('没有选中的商品')).toBeVisible();
  });
});
