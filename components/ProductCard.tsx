// components/ProductCard.tsx

'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ShoppingCart, Plus, Minus, Star, Flame } from 'lucide-react';
import useCartStore from '@/stores/useCartStore';
import { useFlyToCart } from '@/components/animation/FlyToCartProvider';
import type { Product } from '@/types';

interface ProductCardProps {
  product: Product;
}

const ProductCard = ({ product }: ProductCardProps) => {
  const cartItem = useCartStore((state) =>
    state.items.find((item) => item.id === product.id)
  );
  const addItem = useCartStore((state) => state.addItem);
  const decreaseItem = useCartStore((state) => state.decreaseItem);
  const { fly } = useFlyToCart();

  const quantity = cartItem?.quantity || 0;
  const isInCart = quantity > 0;
  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const handleAdd = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    fly(e.currentTarget, product.image);
    addItem(product);
  };

  const handleDecrease = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    decreaseItem(product.id);
  };

  return (
    <Link
      href={`/product/${product.id}`}
      className="group flex flex-col bg-white rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-1 overflow-hidden transition-all duration-300 border border-gray-100"
    >
      <div className="relative w-full aspect-square bg-gray-50 overflow-hidden">
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 100vw, 33vw"
          className="object-cover group-hover:scale-110 transition-transform duration-500"
        />

        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {product.isHot && (
            <span className="inline-flex items-center gap-0.5 bg-gradient-to-r from-orange-500 to-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-md">
              <Flame size={10} /> HOT
            </span>
          )}
          {product.isFlashSale && (
            <span className="bg-gradient-to-r from-purple-500 to-pink-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-md">
              ⚡ 秒杀
            </span>
          )}
        </div>

        {discount > 0 && (
          <div className="absolute top-2 right-2 bg-white/90 backdrop-blur text-red-500 text-xs font-bold px-2 py-0.5 rounded-full shadow-md">
            -{discount}%
          </div>
        )}

        {isInCart && (
          <div className="absolute bottom-2 right-2 bg-green-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
            已加购 {quantity}
          </div>
        )}
      </div>

      <div className="flex flex-col flex-1 p-3 sm:p-4 gap-2">
        <h3 className="text-sm sm:text-base font-semibold text-gray-900 line-clamp-2 leading-snug">
          {product.name}
        </h3>

        <div className="flex items-center gap-2 text-xs text-gray-500">
          <div className="flex items-center gap-0.5">
            <Star size={12} className="fill-yellow-400 text-yellow-400" />
            <span className="font-medium text-gray-700">{product.rating}</span>
          </div>
          <span>·</span>
          <span>已售 {product.salesCount?.toLocaleString()}</span>
        </div>

        <div className="flex items-end justify-between mt-auto pt-1">
          <div className="flex flex-col">
            <div className="flex items-baseline gap-1">
              <span className="text-xs text-red-500 font-medium">¥</span>
              <span className="text-xl sm:text-2xl font-black text-red-500 leading-none">
                {product.price.toFixed(0)}
              </span>
            </div>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-xs text-gray-400 line-through mt-0.5">
                ¥{product.originalPrice.toFixed(0)}
              </span>
            )}
          </div>

          {!isInCart ? (
            <button
              onClick={handleAdd}
              className="flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 bg-gradient-to-br from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white rounded-full shadow-md hover:shadow-lg hover:scale-110 transition-all"
              aria-label="加入购物车"
            >
              <ShoppingCart size={16} />
            </button>
          ) : (
            <div className="flex items-center gap-1">
              <button
                onClick={handleDecrease}
                className="w-7 h-7 flex items-center justify-center bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full transition-colors"
                aria-label="减少"
              >
                <Minus size={14} />
              </button>
              <span className="min-w-[20px] text-center font-bold text-gray-900 text-sm">
                {quantity}
              </span>
              <button
                onClick={handleAdd}
                className="w-7 h-7 flex items-center justify-center bg-gradient-to-br from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white rounded-full transition-colors"
                aria-label="增加"
              >
                <Plus size={14} />
              </button>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
