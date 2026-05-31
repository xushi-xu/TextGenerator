// components/product/BuyBar.tsx

'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { Headset, ShoppingBag } from 'lucide-react';
import useCartStore from '@/stores/useCartStore';
import { useFlyToCart } from '@/components/animation/FlyToCartProvider';
import type { Product } from '@/types';

interface BuyBarProps {
  product: Product;
}

const BuyBar = ({ product }: BuyBarProps) => {
  const items = useCartStore((state) => state.items);
  const addItem = useCartStore((state) => state.addItem);
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const { setTarget, fly } = useFlyToCart();
  const cartIconRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    setTarget(cartIconRef.current);
    return () => setTarget(null);
  }, [setTarget]);

  const handleAdd = (e: React.MouseEvent<HTMLButtonElement>) => {
    fly(e.currentTarget, product.image);
    addItem(product);
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-100 shadow-2xl pb-safe">
      <div className="max-w-6xl mx-auto flex items-center gap-2 p-2.5">
        <button className="flex flex-col items-center justify-center text-gray-500 hover:text-red-500 px-2">
          <Headset size={20} />
          <span className="text-[10px]">客服</span>
        </button>

        <Link
          href="/cart"
          className="relative flex flex-col items-center justify-center text-gray-500 hover:text-red-500 px-2"
        >
          <span ref={cartIconRef} className="inline-block">
            <ShoppingBag size={20} />
          </span>
          <span className="text-[10px]">购物车</span>
          {totalCount > 0 && (
            <span className="absolute top-0 right-0 bg-red-500 text-white text-[9px] font-bold rounded-full min-w-[16px] h-4 flex items-center justify-center px-1">
              {totalCount}
            </span>
          )}
        </Link>

        <div className="flex-1 flex rounded-full overflow-hidden shadow-md">
          <button
            onClick={handleAdd}
            className="flex-1 bg-gradient-to-r from-orange-400 to-orange-500 hover:from-orange-500 hover:to-orange-600 text-white font-bold py-3 transition-colors"
          >
            加入购物车
          </button>
          <button className="flex-1 bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 text-white font-bold py-3 transition-colors">
            立即购买
          </button>
        </div>
      </div>
    </div>
  );
};

export default BuyBar;
