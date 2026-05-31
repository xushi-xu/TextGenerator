// app/category/page.tsx
// 分类页（Server Component）

import { getAllCategories, getAllProducts } from '@/lib/db';
import CategoryClient from '@/components/category/CategoryClient';

export default async function CategoryPage() {
  const [categories, productsResult] = await Promise.all([
    getAllCategories(),
    getAllProducts(), // 默认 pageSize=999，等于全量
  ]);

  return <CategoryClient categories={categories} products={productsResult.data} />;
}
