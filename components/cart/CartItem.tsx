// components/cart/CartItem.tsx

'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Minus, Plus, Trash2 } from 'lucide-react';
import Checkbox from './Checkbox';
import useCartStore from '@/stores/useCartStore';
import { useFlyToCart } from '@/components/animation/FlyToCartProvider';
import type { CartItem as CartItemType } from '@/types';

interface CartItemProps {
  item: CartItemType;
}

const CartItem = ({ item }: CartItemProps) => {
  const toggleSelect = useCartStore((s) => s.toggleSelect);
  const addItem = useCartStore((s) => s.addItem);
  const decreaseItem = useCartStore((s) => s.decreaseItem);
  const removeItem = useCartStore((s) => s.removeItem);
  const { fly } = useFlyToCart();

  const handleAdd = (e: React.MouseEvent<HTMLButtonElement>) => {
    fly(e.currentTarget, item.image);
    addItem(item);
  };

  return (
    <div className="bg-white rounded-2xl p-3 sm:p-4 flex items-start gap-3">
      <div className="pt-12 sm:pt-14">
        <Checkbox checked={item.selected} onChange={() => toggleSelect(item.id)} />
      </div>

      <Link
        href={`/product/${item.id}`}
        className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden bg-gray-100 shrink-0"
      >
        <Image src={item.image} alt={item.name} fill sizes="100px" className="object-cover" />
      </Link>

      <div className="flex-1 min-w-0 flex flex-col gap-1.5">
        <div className="flex items-start justify-between gap-2">
          <Link
            href={`/product/${item.id}`}
            className="text-sm sm:text-base font-medium text-gray-900 line-clamp-2 leading-snug hover:text-red-500"
          >
            {item.name}
          </Link>
          <button
            onClick={() => removeItem(item.id)}
            className="text-gray-300 hover:text-red-500 p-1 -m-1 shrink-0"
            aria-label="删除"
          >
            <Trash2 size={16} />
          </button>
        </div>

        <div className="text-[11px] text-gray-500 bg-gray-50 self-start px-1.5 py-0.5 rounded">
          官方标配
        </div>

        <div className="flex items-end justify-between mt-1">
          <div className="flex items-baseline gap-1">
            <span className="text-red-500 text-sm font-medium">¥</span>
            <span className="text-red-500 text-lg sm:text-xl font-black leading-none">
              {item.price.toFixed(0)}
            </span>
            {item.originalPrice && (
              <span className="text-xs text-gray-400 line-through ml-1">
                ¥{item.originalPrice.toFixed(0)}
              </span>
            )}
          </div>

          <div className="flex items-center bg-gray-100 rounded-full">
            <button
              onClick={() => decreaseItem(item.id)}
              className="w-7 h-7 flex items-center justify-center text-gray-700 hover:bg-gray-200 rounded-full transition-colors"
              aria-label="减少"
            >
              <Minus size={14} />
            </button>
            <span className="min-w-[28px] text-center text-sm font-semibold text-gray-900">
              {item.quantity}
            </span>
            <button
              onClick={handleAdd}
              className="w-7 h-7 flex items-center justify-center text-white bg-gradient-to-br from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 rounded-full transition-colors"
              aria-label="增加"
            >
              <Plus size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartItem;
