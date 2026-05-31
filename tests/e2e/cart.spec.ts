// tests/e2e/cart.spec.ts
// 购物车：加购 + 数量调整 + 选中态 + 结算入口
// ----------------------------------------------------

import { expect, test } from '@playwright/test';

test.describe('购物车', () => {
  test.beforeEach(async ({ context }) => {
    // 每个测试开始前清掉 localStorage 里的购物车（避免相互干扰）
    await context.clearCookies();
    await context.addInitScript(() => {
      window.localStorage.removeItem('mall-cart-storage');
    });
  });

  test('加购物车 → TabBar 角标更新', async ({ page }) => {
    await page.goto('/');

    // 找首张商品卡的"加购物车"按钮（aria-label）
    const addBtn = page.getByRole('button', { name: '加入购物车' }).first();
    await addBtn.click();

    // 飞入动画 700ms 后角标应该显示 1
    await expect(page.getByText('1', { exact: true })).toBeVisible();
  });

  test('点同一商品两次 → 数量变 2', async ({ page }) => {
    await page.goto('/');
    const addBtn = page.getByRole('button', { name: '加入购物车' }).first();
    await addBtn.click();
    // 点完后按钮变成数量调节器，找 + 号
    await page.getByRole('button', { name: '增加' }).first().click();
    await expect(page.getByText('已加购 2')).toBeVisible();
  });

  test('从首页进购物车 → 看到加购的商品', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: '加入购物车' }).first().click();

    // TabBar 上的购物车 tab
    await page.getByRole('link', { name: /购物车/ }).first().click();
    await expect(page).toHaveURL('/cart');

    // 购物车页应有结算按钮
    await expect(page.getByRole('button', { name: /结算/ })).toBeVisible();
  });

  test('购物车里调数量 → 合计金额变化', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: '加入购物车' }).first().click();
    await page.goto('/cart');

    // 记录初始合计
    const totalBefore = await page.locator('text=/¥\\d+\\.\\d{2}/').last().textContent();

    // 在购物车里点 +
    await page.getByRole('button', { name: '增加' }).click();
    // 数量变 2 后合计应变（不严格判断数值，只看变化）
    await expect(async () => {
      const totalAfter = await page.locator('text=/¥\\d+\\.\\d{2}/').last().textContent();
      expect(totalAfter).not.toBe(totalBefore);
    }).toPass({ timeout: 3000 });
  });

  test('空购物车 → 显示「去逛逛」引导', async ({ page }) => {
    await page.goto('/cart');
    await expect(page.getByText('购物车空空如也')).toBeVisible();
    await expect(page.getByRole('link', { name: '去逛逛' })).toBeVisible();
  });
});
