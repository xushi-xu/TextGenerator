// components/FlashSale.tsx

'use client';

import { Flame, Clock } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import useCartStore from '@/stores/useCartStore';
import { useFlyToCart } from '@/components/animation/FlyToCartProvider';
import type { Product } from '@/types';

interface FlashSaleProps {
  products: Product[];
}

const FlashSale = ({ products }: FlashSaleProps) => {
  const addItem = useCartStore((state) => state.addItem);
  const { fly } = useFlyToCart();

  if (!products || products.length === 0) return null;

  const handleBuy = (e: React.MouseEvent<HTMLButtonElement>, product: Product) => {
    e.preventDefault();
    e.stopPropagation();
    fly(e.currentTarget, product.image);
    addItem(product);
  };

  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-orange-50 via-rose-50 to-pink-50 border border-rose-100 p-4 sm:p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="bg-gradient-to-r from-red-500 to-orange-500 text-white p-1.5 rounded-lg shadow-md">
            <Flame size={18} />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-gray-900">限时秒杀</h3>
            <p className="text-xs text-gray-500">每日 0 点更新</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-xs sm:text-sm text-gray-700">
          <Clock size={14} className="text-red-500" />
          <span className="font-medium">距结束</span>
          <span className="bg-gray-900 text-white font-mono px-1.5 py-0.5 rounded">02</span>
          <span className="font-mono">:</span>
          <span className="bg-gray-900 text-white font-mono px-1.5 py-0.5 rounded">35</span>
          <span className="font-mono">:</span>
          <span className="bg-gray-900 text-white font-mono px-1.5 py-0.5 rounded">18</span>
        </div>
      </div>

      <div className="flex gap-3 overflow-x-auto scrollbar-hide -mx-4 sm:-mx-5 px-4 sm:px-5 pb-1">
        {products.map((p) => {
          const discount = p.originalPrice
            ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100)
            : 0;
          return (
            <div
              key={p.id}
              className="flex-shrink-0 w-36 sm:w-40 bg-white rounded-2xl shadow-sm hover:shadow-md transition-all overflow-hidden border border-gray-100"
            >
              <Link href={`/product/${p.id}`} className="block">
                <div className="relative w-full h-36 sm:h-40 bg-gray-50">
                  <Image src={p.image} alt={p.name} fill sizes="160px" className="object-cover" />
                  <div className="absolute top-2 left-2 bg-gradient-to-r from-red-500 to-orange-500 text-white text-xs font-bold px-2 py-0.5 rounded-full shadow-md">
                    {discount}% OFF
                  </div>
                </div>
              </Link>
              <div className="p-2.5 space-y-1">
                <Link
                  href={`/product/${p.id}`}
                  className="block text-xs sm:text-sm font-medium text-gray-900 line-clamp-2 h-8 sm:h-10 hover:text-red-500"
                >
                  {p.name}
                </Link>
                <div className="flex items-baseline gap-1">
                  <span className="text-base sm:text-lg font-bold text-red-500">
                    ¥{p.price.toFixed(0)}
                  </span>
                  {p.originalPrice && (
                    <span className="text-xs text-gray-400 line-through">
                      ¥{p.originalPrice.toFixed(0)}
                    </span>
                  )}
                </div>
                <button
                  onClick={(e) => handleBuy(e, p)}
                  className="w-full bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white text-xs font-semibold py-1.5 rounded-full transition-all"
                >
                  立即抢购
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default FlashSale;
