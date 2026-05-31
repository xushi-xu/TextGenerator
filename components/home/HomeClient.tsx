// components/home/HomeClient.tsx

'use client';

import { Suspense, useEffect, useState } from 'react';
import SearchBar from '@/components/SearchBar';
import CategoryGrid from '@/components/CategoryGrid';
import Hero from '@/components/Hero';
import FlashSale from '@/components/FlashSale';
import InfiniteProductGrid from './InfiniteProductGrid';
import useDebounce from '@/hooks/useDebounce';
import useUrlState from '@/hooks/useUrlState';
import type { Category, Product } from '@/types';

interface HomeContentProps {
  initialProducts: Product[];
  initialHasMore: boolean;
  categories: Category[];
  flashSaleProducts: Product[];
}

function HomeContent({
  initialProducts,
  initialHasMore,
  categories,
  flashSaleProducts,
}: HomeContentProps) {
  const [urlKeyword, setUrlKeyword] = useUrlState('q', '');
  const [activeCategory, setActiveCategory] = useUrlState('cat', 'all');

  const [inputValue, setInputValue] = useState<string>(urlKeyword);
  const debouncedInput = useDebounce(inputValue, 300);

  useEffect(() => {
    if (debouncedInput !== urlKeyword) {
      setUrlKeyword(debouncedInput);
    }
  }, [debouncedInput, urlKeyword, setUrlKeyword]);

  useEffect(() => {
    setInputValue(urlKeyword);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlKeyword]);

  const isFiltering = urlKeyword || activeCategory !== 'all';

  const handleReset = () => {
    setInputValue('');
    setUrlKeyword('');
    setActiveCategory('all');
  };

  return (
    <main className="min-h-screen pb-20">
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
          <h1 className="text-xl sm:text-2xl font-black bg-gradient-to-r from-red-500 to-orange-500 bg-clip-text text-transparent shrink-0">
            🛍️ 好物
          </h1>
          <div className="flex-1">
            <SearchBar value={inputValue} onChange={setInputValue} />
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-4 sm:py-6 space-y-5 sm:space-y-6">
        <Hero />

        <section className="bg-white rounded-3xl shadow-sm p-4 sm:p-5 border border-gray-100">
          <h3 className="text-sm font-semibold text-gray-700 mb-3 sm:mb-4 px-1">选购分类</h3>
          <CategoryGrid
            categories={categories}
            activeId={activeCategory}
            onChange={setActiveCategory}
          />
        </section>

        {!isFiltering && <FlashSale products={flashSaleProducts} />}

        <section className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-baseline gap-2">
              <h3 className="text-base sm:text-lg font-bold text-gray-900">
                {isFiltering ? '搜索结果' : '为你推荐'}
              </h3>
            </div>
            {isFiltering && (
              <button
                onClick={handleReset}
                className="text-xs sm:text-sm text-red-500 hover:text-red-600 font-medium"
              >
                重置筛选
              </button>
            )}
          </div>

          <InfiniteProductGrid
            initialItems={initialProducts}
            initialHasMore={initialHasMore}
            keyword={urlKeyword}
            category={activeCategory}
            onReset={handleReset}
          />
        </section>
      </div>
    </main>
  );
}

interface HomeClientProps {
  initialProducts: Product[];
  initialHasMore: boolean;
  initialCategories: Category[];
  flashSaleProducts: Product[];
}

export default function HomeClient({
  initialProducts,
  initialHasMore,
  initialCategories,
  flashSaleProducts,
}: HomeClientProps) {
  return (
    <Suspense fallback={null}>
      <HomeContent
        initialProducts={initialProducts}
        initialHasMore={initialHasMore}
        categories={initialCategories}
        flashSaleProducts={flashSaleProducts}
      />
    </Suspense>
  );
}
