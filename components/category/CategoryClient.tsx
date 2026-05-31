// components/category/CategoryClient.tsx

'use client';

import { Suspense, useMemo } from 'react';
import ProductCard from '@/components/ProductCard';
import useUrlState from '@/hooks/useUrlState';
import type { Category, Product } from '@/types';

interface CategoryContentProps {
  categories: Category[];
  products: Product[];
}

function CategoryContent({ categories, products }: CategoryContentProps) {
  const sideCategories = categories.filter((c) => c.id !== 'all');
  const defaultId = sideCategories[0]?.id ?? '';

  const [activeId, setActiveId] = useUrlState('cat', defaultId);

  const filteredProducts = useMemo(
    () => products.filter((p) => p.categoryId === activeId),
    [products, activeId]
  );

  const activeName = sideCategories.find((c) => c.id === activeId)?.name;
  const activeIcon = sideCategories.find((c) => c.id === activeId)?.icon;

  return (
    <main className="min-h-screen pb-20 bg-gray-100">
      <header className="sticky top-0 z-30 bg-white border-b border-gray-100">
        <div className="px-4 py-3 text-center">
          <h1 className="text-base font-bold text-gray-900">商品分类</h1>
        </div>
      </header>

      <div className="flex max-w-6xl mx-auto">
        <aside className="w-20 sm:w-24 shrink-0 bg-gray-50 min-h-[calc(100vh-100px)]">
          <ul>
            {sideCategories.map((cat) => {
              const isActive = cat.id === activeId;
              return (
                <li key={cat.id}>
                  <button
                    onClick={() => setActiveId(cat.id)}
                    className={`relative w-full py-4 flex flex-col items-center gap-1 text-xs sm:text-sm transition-colors ${
                      isActive
                        ? 'bg-white text-red-500 font-semibold'
                        : 'text-gray-700 hover:bg-white/60'
                    }`}
                  >
                    {isActive && (
                      <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-red-500 rounded-r-full" />
                    )}
                    <span className="text-xl">{cat.icon}</span>
                    <span className="whitespace-nowrap">{cat.name}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        <section className="flex-1 p-3 sm:p-4 min-w-0">
          <div className="bg-gradient-to-r from-rose-50 to-orange-50 border border-rose-100 rounded-xl px-3 py-2 mb-3 flex items-center gap-2">
            <span className="text-lg">{activeIcon}</span>
            <span className="text-sm font-semibold text-gray-900">{activeName}</span>
            <span className="ml-auto text-xs text-gray-500">共 {filteredProducts.length} 件</span>
          </div>

          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            <div className="text-center text-gray-400 py-12">该分类暂无商品</div>
          )}
        </section>
      </div>
    </main>
  );
}

interface CategoryClientProps {
  categories: Category[];
  products: Product[];
}

export default function CategoryClient({ categories, products }: CategoryClientProps) {
  return (
    <Suspense fallback={null}>
      <CategoryContent categories={categories} products={products} />
    </Suspense>
  );
}
