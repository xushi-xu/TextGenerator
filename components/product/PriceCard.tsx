// components/product/PriceCard.tsx

'use client';

import { Clock, Tag } from 'lucide-react';
import useCountdown from '@/hooks/useCountdown';
import type { Product } from '@/types';

interface PriceCardProps {
  product: Product;
}

const PriceCard = ({ product }: PriceCardProps) => {
  const targetTime = new Date();
  targetTime.setHours(23, 59, 59, 999);
  const { hours, minutes, seconds } = useCountdown(targetTime);

  const saving = product.originalPrice ? product.originalPrice - product.price : 0;

  return (
    <div className="rounded-2xl overflow-hidden shadow-md">
      <div className="bg-gradient-to-r from-red-600 via-rose-500 to-orange-500 text-white px-4 py-2 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className="bg-yellow-300 text-red-700 text-xs font-bold px-2 py-0.5 rounded">限时特价</span>
          <span className="text-sm font-medium">今日抢购价</span>
        </div>
        <div className="flex items-center gap-1 text-xs">
          <Clock size={14} />
          <span>距结束</span>
          <span className="bg-black/30 font-mono px-1.5 py-0.5 rounded">{hours}</span>
          <span>:</span>
          <span className="bg-black/30 font-mono px-1.5 py-0.5 rounded">{minutes}</span>
          <span>:</span>
          <span className="bg-black/30 font-mono px-1.5 py-0.5 rounded">{seconds}</span>
        </div>
      </div>

      <div className="bg-white p-4 space-y-3">
        <div className="flex items-baseline gap-2">
          <span className="text-red-500 font-bold text-base">¥</span>
          <span className="text-red-500 font-black text-4xl leading-none">
            {product.price.toFixed(0)}
          </span>
          {product.originalPrice && (
            <span className="text-gray-400 line-through text-sm">
              ¥{product.originalPrice.toFixed(0)}
            </span>
          )}
          {saving > 0 && (
            <span className="ml-auto bg-red-50 text-red-500 text-xs font-bold px-2 py-1 rounded">
              立省 ¥{saving.toFixed(0)}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 bg-gradient-to-r from-rose-50 to-orange-50 border border-dashed border-rose-300 rounded-xl p-2.5">
          <div className="bg-gradient-to-br from-red-500 to-orange-500 text-white p-1.5 rounded-lg">
            <Tag size={14} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold text-gray-900">
              领券再减 <span className="text-red-500">¥100</span>
            </div>
            <div className="text-[11px] text-gray-500">满 ¥1000 可用 · 仅剩 200 张</div>
          </div>
          <button className="bg-red-500 hover:bg-red-600 text-white text-xs font-bold px-3 py-1.5 rounded-full whitespace-nowrap">
            立即领取
          </button>
        </div>

        <div>
          <h1 className="text-lg sm:text-xl font-bold text-gray-900 leading-snug">{product.name}</h1>
          <p className="text-sm text-gray-500 mt-1">{product.description}</p>
          <div className="flex flex-wrap gap-1.5 mt-2">
            {product.tags?.map((tag) => (
              <span key={tag} className="text-[11px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                #{tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PriceCard;
