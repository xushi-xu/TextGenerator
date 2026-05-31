// components/cart/EmptyCart.tsx

'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ShoppingBag } from 'lucide-react';
import { PRODUCTS } from '@/lib/mockData';

const EmptyCart = () => {
  const recommends = [...PRODUCTS]
    .sort((a, b) => b.salesCount - a.salesCount)
    .slice(0, 6);

  return (
    <div className="flex flex-col items-center pt-12 pb-8 px-4">
      <div className="w-24 h-24 rounded-full bg-gray-100 flex items-center justify-center mb-4">
        <ShoppingBag size={42} className="text-gray-300" />
      </div>
      <h3 className="text-lg font-semibold text-gray-700">购物车空空如也</h3>
      <p className="text-sm text-gray-400 mt-1">看看有什么想买的吧</p>
      <Link
        href="/"
        className="mt-5 px-6 py-2.5 bg-gradient-to-r from-red-500 to-orange-500 text-white font-bold rounded-full shadow-md hover:shadow-lg transition-all"
      >
        去逛逛
      </Link>

      <div className="w-full mt-10">
        <h4 className="text-sm font-semibold text-gray-700 mb-3 px-1">🔥 热销推荐</h4>
        <div className="flex gap-3 overflow-x-auto scrollbar-hide -mx-4 px-4 pb-1">
          {recommends.map((p) => (
            <Link
              key={p.id}
              href={`/product/${p.id}`}
              className="flex-shrink-0 w-32 bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all"
            >
              <div className="relative w-full h-32 bg-gray-50">
                <Image src={p.image} alt={p.name} fill sizes="128px" className="object-cover" />
              </div>
              <div className="p-2">
                <div className="text-xs text-gray-900 line-clamp-2 h-8">{p.name}</div>
                <div className="text-red-500 font-bold text-sm mt-1">
                  ¥{p.price.toFixed(0)}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default EmptyCart;
