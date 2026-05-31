// components/CartBar.tsx
// 备用组件：旧版首页悬浮购物车，目前 TabBar 接管，保留供其他场景

'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { ShoppingBag, Trash2 } from 'lucide-react';
import useCartStore from '@/stores/useCartStore';
import { useFlyToCart } from '@/components/animation/FlyToCartProvider';

const CartBar = () => {
  const items = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clearCart);
  const { setTarget } = useFlyToCart();
  const iconRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setTarget(iconRef.current);
    return () => setTarget(null);
  }, [setTarget]);

  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  if (totalCount === 0) return null;

  return (
    <div className="fixed bottom-3 left-3 right-3 z-50 sm:bottom-6 sm:left-auto sm:right-6 sm:max-w-md bg-gradient-to-r from-red-500 via-rose-500 to-orange-500 text-white shadow-2xl shadow-red-300 rounded-full animate-slide-up">
      <div className="flex items-center justify-between p-2 pl-4 gap-3">
        <Link href="/cart" className="flex items-center gap-3 flex-1 min-w-0">
          <div ref={iconRef} className="relative shrink-0">
            <ShoppingBag size={26} className="text-white" />
            <span className="absolute -top-1.5 -right-2 bg-yellow-300 text-red-600 text-[10px] font-black rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1 shadow">
              {totalCount}
            </span>
          </div>
          <div className="min-w-0">
            <div className="text-[10px] text-white/80 leading-tight">合计</div>
            <div className="text-lg font-black leading-tight">¥{totalPrice.toFixed(2)}</div>
          </div>
        </Link>

        <button onClick={clearCart} className="text-white/70 hover:text-white p-2" aria-label="清空购物车">
          <Trash2 size={16} />
        </button>

        <Link
          href="/cart"
          className="bg-white text-red-500 font-bold px-5 py-2.5 rounded-full hover:bg-yellow-100 transition-colors shadow-md whitespace-nowrap"
        >
          去结算
        </Link>
      </div>
    </div>
  );
};

export default CartBar;
