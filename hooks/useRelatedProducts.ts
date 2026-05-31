// hooks/useRelatedProducts.ts
// 「猜你喜欢」相关商品 - useQuery 单次请求示例
// ----------------------------------------------------
// 这里用 useQuery 演示 React Query 的"单次请求 + 缓存"模式
// 与 useInfiniteQuery 不同，useQuery 适合：
//   - 一次请求拿全量
//   - 简单的 GET 接口
//   - 不分页
// ----------------------------------------------------

'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { Product } from '@/types';

export function useRelatedProducts(category: string, excludeId: number) {
  return useQuery<Product[]>({
    // queryKey 包含所有依赖参数
    // 切换商品时 (excludeId 变) 自动重新请求
    queryKey: ['products', 'related', category, excludeId],

    queryFn: async () => {
      const result = await api.fetchProducts({
        cat: category,
        page: 1,
        pageSize: 8,
      });
      // 排除当前商品自己
      return result.data.filter((p) => p.id !== excludeId).slice(0, 6);
    },

    // 这类推荐数据 5 分钟内不重拉（覆盖全局默认 1 分钟）
    staleTime: 5 * 60 * 1000,

    // 当 category 缺失时不请求
    enabled: !!category,
  });
}
