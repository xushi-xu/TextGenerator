// hooks/useInfiniteProducts.ts
// 用 React Query 重写的无限滚动 Hook
// ----------------------------------------------------
// 对比旧版（手写）：
//   - 80+ 行 → 40 行
//   - 不需要 loadingRef 防抖锁（React Query 内置去重）
//   - 不需要 cancelled 标志位（React Query 自动处理竞态）
//   - 不需要监听 filterKey 变化重置（queryKey 变 → 自动重新请求）
//   - 免费获得：缓存、去重、后台刷新、DevTools
// ----------------------------------------------------

'use client';

import { useInfiniteQuery } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { api } from '@/lib/api';
import type { PaginatedResponse, Product } from '@/types';

const PAGE_SIZE = 8;

interface UseInfiniteProductsOptions {
  initialItems?: Product[];
  initialHasMore?: boolean;
  keyword?: string;
  category?: string;
}

interface UseInfiniteProductsReturn {
  items: Product[];
  loading: boolean;
  error: Error | null;
  hasMore: boolean;
  sentinelRef: React.RefObject<HTMLDivElement>;
}

export function useInfiniteProducts({
  initialItems = [],
  initialHasMore = true,
  keyword = '',
  category = 'all',
}: UseInfiniteProductsOptions): UseInfiniteProductsReturn {
  // === 核心：用 useInfiniteQuery 取代所有手写状态机 ===
  const query = useInfiniteQuery<PaginatedResponse<Product>, Error>({
    // queryKey = 缓存的 key。变化时会自动重新请求
    // 这里把筛选条件放进 key → 切换分类时 React Query 自动管理
    queryKey: ['products', { keyword, category }],

    // 实际请求函数。pageParam 由 getNextPageParam 决定
    queryFn: ({ pageParam }) =>
      api.fetchProducts({
        q: keyword,
        cat: category,
        page: pageParam as number,
        pageSize: PAGE_SIZE,
      }),

    // 第一页的页码
    initialPageParam: 1,

    // 决定下一页的 pageParam
    // 返回 undefined → 没有下一页（hasNextPage=false）
    getNextPageParam: (lastPage) =>
      lastPage.hasMore ? lastPage.page + 1 : undefined,

    // 初始数据：用 SC 传来的 page 1，避免组件挂载后的额外请求
    // structuralSharing: 即使数据完全相等也复用引用，减少不必要的渲染
    initialData:
      initialItems.length > 0
        ? {
            pages: [
              {
                data: initialItems,
                page: 1,
                pageSize: PAGE_SIZE,
                total: initialItems.length,
                hasMore: initialHasMore,
              },
            ],
            pageParams: [1],
          }
        : undefined,
  });

  const sentinelRef = useRef<HTMLDivElement>(null);

  // === IntersectionObserver 哨兵：进入视口 → fetchNextPage ===
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (
          entries[0].isIntersecting &&
          query.hasNextPage &&
          !query.isFetchingNextPage
        ) {
          query.fetchNextPage();
        }
      },
      { rootMargin: '200px' }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [query.hasNextPage, query.isFetchingNextPage, query.fetchNextPage]);

  // 把多页扁平化成单一 items 数组
  const items = query.data?.pages.flatMap((p) => p.data) ?? [];

  return {
    items,
    loading: query.isFetching,
    hasMore: query.hasNextPage ?? false,
    error: (query.error as Error) ?? null,
    sentinelRef,
  };
}
