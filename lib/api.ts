// lib/api.ts
// 客户端 HTTP API 封装 - 全类型化
// ----------------------------------------------------

import type { Category, PaginatedResponse, Product, ProductsQuery } from '@/types';

interface ApiEnvelope<T> {
  data?: T;
  error?: string;
}

async function request<T = unknown>(
  path: string,
  options: RequestInit = {}
): Promise<T | null> {
  const res = await fetch(path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  if (!res.ok) {
    if (res.status === 404) return null;
    throw new Error(`API ${res.status}: ${path}`);
  }

  return (await res.json()) as T;
}

interface FetchProductsParams extends ProductsQuery {
  q?: string;
  cat?: string;
}

export const api = {
  /** 拉分页商品 */
  fetchProducts(
    params: FetchProductsParams = {}
  ): Promise<PaginatedResponse<Product>> {
    const entries = Object.entries(params).filter(
      ([, v]) => v != null && v !== ''
    ) as [string, string | number][];
    const qs = new URLSearchParams(
      entries.map(([k, v]) => [k, String(v)])
    ).toString();
    return request<PaginatedResponse<Product>>(
      `/api/products${qs ? `?${qs}` : ''}`
    ).then((r) => r as PaginatedResponse<Product>);
  },

  async fetchProduct(id: number | string): Promise<Product | null> {
    const json = await request<ApiEnvelope<Product>>(`/api/products/${id}`);
    return json?.data ?? null;
  },

  async fetchCategories(): Promise<Category[]> {
    const json = await request<ApiEnvelope<Category[]>>('/api/categories');
    return json?.data ?? [];
  },
};
