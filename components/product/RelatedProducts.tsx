// components/product/RelatedProducts.tsx
// 「猜你喜欢」横滑模块 - 演示 useQuery
// ----------------------------------------------------
// 详情页里嵌入这个组件 → 自动从缓存或网络拉同分类商品
// 多次进入同一详情页时，因为 React Query 缓存：第二次秒开
// ----------------------------------------------------

'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Sparkles } from 'lucide-react';
import { useRelatedProducts } from '@/hooks/useRelatedProducts';
import Skeleton from '@/components/skeleton/Skeleton';

interface RelatedProductsProps {
  categoryId: string;
  excludeId: number;
}

const RelatedProducts = ({ categoryId, excludeId }: RelatedProductsProps) => {
  const { data: products, isLoading, error } = useRelatedProducts(categoryId, excludeId);

  return (
    <div className="bg-white rounded-2xl p-4 space-y-3">
      <div className="flex items-center gap-2">
        <Sparkles size={16} className="text-orange-500" />
        <h3 className="text-base font-bold text-gray-900">猜你喜欢</h3>
      </div>

      {error && <div className="text-sm text-red-500">加载失败</div>}

      <div className="flex gap-3 overflow-x-auto scrollbar-hide -mx-4 px-4 pb-1">
        {isLoading
          ? // 加载中：4 个卡片骨架
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex-shrink-0 w-32 space-y-2">
                <Skeleton className="w-32 h-32 !rounded-2xl" />
                <Skeleton className="h-3 w-full" variant="text" />
                <Skeleton className="h-3 w-2/3" variant="text" />
                <Skeleton className="h-4 w-12" variant="text" />
              </div>
            ))
          : products?.map((p) => (
              <Link
                key={p.id}
                href={`/product/${p.id}`}
                className="flex-shrink-0 w-32 group"
              >
                <div className="relative w-32 h-32 rounded-2xl overflow-hidden bg-gray-50">
                  <Image
                    src={p.image}
                    alt={p.name}
                    fill
                    sizes="128px"
                    className="object-cover group-hover:scale-105 transition-transform"
                  />
                </div>
                <div className="mt-1.5 text-xs text-gray-900 line-clamp-2 h-8 leading-snug">
                  {p.name}
                </div>
                <div className="text-red-500 font-bold text-sm mt-0.5">
                  ¥{p.price.toFixed(0)}
                </div>
              </Link>
            ))}
      </div>
    </div>
  );
};

export default RelatedProducts;
