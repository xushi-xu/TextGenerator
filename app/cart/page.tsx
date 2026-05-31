// app/cart/page.tsx

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import useCartStore from '@/stores/useCartStore';
import CartItem from '@/components/cart/CartItem';
import CheckoutBar from '@/components/cart/CheckoutBar';
import EmptyCart from '@/components/cart/EmptyCart';

export default function CartPage() {
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const [isEditMode, setIsEditMode] = useState(false);

  const isEmpty = items.length === 0;

  return (
    <main className="min-h-screen bg-gray-100 pb-28">
      <header className="sticky top-0 z-20 bg-white border-b border-gray-100">
        <div className="max-w-6xl mx-auto flex items-center justify-between px-3 py-3">
          <button
            onClick={() => router.back()}
            className="w-9 h-9 flex items-center justify-center text-gray-700 hover:text-red-500"
            aria-label="返回"
          >
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-base font-bold text-gray-900">
            购物车
            {!isEmpty && <span className="text-gray-400 font-normal ml-1">({items.length})</span>}
          </h1>
          {!isEmpty ? (
            <button
              onClick={() => setIsEditMode((v) => !v)}
              className="text-sm text-gray-700 hover:text-red-500 px-2 font-medium"
            >
              {isEditMode ? '完成' : '管理'}
            </button>
          ) : (
            <span className="w-9" />
          )}
        </div>
      </header>

      {isEmpty ? (
        <EmptyCart />
      ) : (
        <>
          <div className="bg-gradient-to-r from-orange-50 to-rose-50 px-4 py-2 text-xs text-orange-700">
            🎁 已优惠 ¥
            {items
              .reduce(
                (sum, i) => sum + ((i.originalPrice || i.price) - i.price) * i.quantity,
                0
              )
              .toFixed(0)}
            ，下单更划算
          </div>

          <div className="max-w-6xl mx-auto px-3 py-3 space-y-2">
            {items.map((item) => (
              <CartItem key={item.id} item={item} />
            ))}
          </div>

          <div className="text-center text-xs text-gray-400 py-4">
            — 共 {items.length} 件商品 —
          </div>
        </>
      )}

      {!isEmpty && <CheckoutBar isEditMode={isEditMode} />}
    </main>
  );
}
