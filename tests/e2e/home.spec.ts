// tests/e2e/home.spec.ts
// 首页：搜索 + 分类筛选 + URL 同步
// ----------------------------------------------------

import { expect, test } from '@playwright/test';

test.describe('首页', () => {
  test('能访问首页并看到品牌标识', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /好物/ })).toBeVisible();
  });

  test('能加载商品列表（首批 8 件）', async ({ page }) => {
    await page.goto('/');
    // 等"为你推荐"出现
    await expect(page.getByText('为你推荐')).toBeVisible();
    // 商品卡至少 8 个（首批分页大小）
    const cards = page.locator('a[href^="/product/"]');
    await expect(cards.first()).toBeVisible();
    expect(await cards.count()).toBeGreaterThanOrEqual(8);
  });

  test('搜索关键词同步到 URL', async ({ page }) => {
    await page.goto('/');
    const search = page.getByPlaceholder(/搜索商品/);
    await search.fill('苹果');

    // 防抖 300ms 后 URL 应该变
    await page.waitForURL(/q=%E8%8B%B9%E6%9E%9C/, { timeout: 2000 });
    await expect(page.getByText('搜索结果')).toBeVisible();
  });

  test('切换分类同步到 URL', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /数码/ }).first().click();
    await page.waitForURL(/cat=phone/);
  });

  test('重置筛选清空 URL 参数', async ({ page }) => {
    await page.goto('/?q=苹果&cat=phone');
    await page.getByRole('button', { name: '重置筛选' }).click();
    await expect(page).toHaveURL('/');
  });
});
