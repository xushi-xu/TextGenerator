// lib/db.ts
// 数据访问层 - 全类型化
// ----------------------------------------------------

import { CATEGORIES, PRODUCTS as BASE_PRODUCTS } from './mockData';
import type {
  Category,
  PaginatedResponse,
  Product,
  ProductsQuery,
} from '@/types';

const delay = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

// 程序化生成 36 件商品（12 base × 3 份）
const ALL_PRODUCTS: Product[] = (() => {
  const list: Product[] = [...BASE_PRODUCTS];
  for (let copy = 1; copy <= 2; copy++) {
    for (const p of BASE_PRODUCTS) {
      list.push({
        ...p,
        id: p.id + copy * 100,
        salesCount: Math.max(50, p.salesCount - copy * 200),
      });
    }
  }
  return list;
})();

export async function getAllProducts(
  query: ProductsQuery = {}
): Promise<PaginatedResponse<Product>> {
  const { page = 1, pageSize = 999, category, keyword } = query;
  await delay(300);

  let list = ALL_PRODUCTS;

  if (category && category !== 'all') {
    list = list.filter((p) => p.categoryId === category);
  }

  if (keyword) {
    const kw = keyword.toLowerCase();
    list = list.filter((p) =>
      [p.name, p.description, ...(p.tags || [])]
        .join(' ')
        .toLowerCase()
        .includes(kw)
    );
  }

  const total = list.length;
  const start = (page - 1) * pageSize;
  const end = start + pageSize;

  return {
    data: list.slice(start, end),
    page,
    pageSize,
    total,
    hasMore: end < total,
  };
}

export async function getProduct(id: string | number): Promise<Product | null> {
  await delay(500);
  return ALL_PRODUCTS.find((p) => String(p.id) === String(id)) || null;
}

export async function getFlashSaleProducts(): Promise<Product[]> {
  await delay(200);
  return ALL_PRODUCTS.filter((p) => p.isFlashSale).slice(0, 8);
}

export async function getAllCategories(): Promise<Category[]> {
  await delay(100);
  return CATEGORIES;
}
