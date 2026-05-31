// components/home/InfiniteProductGrid.tsx

'use client';

import { useInfiniteProducts } from '@/hooks/useInfiniteProducts';
import ProductCard from '@/components/ProductCard';
import SkeletonProductCard from '@/components/skeleton/SkeletonProductCard';
import EmptyState from '@/components/EmptyState';
import type { Product } from '@/types';

interface InfiniteProductGridProps {
  initialItems: Product[];
  initialHasMore: boolean;
  keyword: string;
  category: string;
  onReset?: () => void;
}

export default function InfiniteProductGrid({
  initialItems,
  initialHasMore,
  keyword,
  category,
  onReset,
}: InfiniteProductGridProps) {
  const { items, loading, hasMore, error, sentinelRef } = useInfiniteProducts({
    initialItems,
    initialHasMore,
    keyword,
    category,
  });

  if (items.length === 0 && !loading) {
    return <EmptyState keyword={keyword} onReset={onReset} />;
  }

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
        {items.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
        {loading &&
          Array.from({ length: 4 }).map((_, i) => <SkeletonProductCard key={`skeleton-${i}`} />)}
      </div>

      {hasMore && !error && <div ref={sentinelRef} className="h-12 mt-4" aria-hidden="true" />}

      {!hasMore && items.length > 0 && !loading && (
        <div className="flex items-center justify-center gap-3 py-8 text-xs text-gray-400">
          <div className="w-12 h-px bg-gray-200" />
          <span>我是有底线的</span>
          <div className="w-12 h-px bg-gray-200" />
        </div>
      )}

      {error && (
        <div className="text-center py-6">
          <div className="text-sm text-red-500 mb-2">加载失败：{error.message}</div>
          <button
            onClick={() => window.location.reload()}
            className="text-sm text-red-500 underline"
          >
            重试
          </button>
        </div>
      )}
    </>
  );
}
