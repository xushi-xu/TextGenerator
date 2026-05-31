// components/CategoryTabs.tsx
// 备用：之前的横向滚动 Tab 版本，目前未使用，保留供二级分类等场景

'use client';

import type { Category } from '@/types';

interface CategoryTabsProps {
  categories: Category[];
  activeId: string;
  onChange: (id: string) => void;
}

const CategoryTabs = ({ categories, activeId, onChange }: CategoryTabsProps) => {
  return (
    <div className="overflow-x-auto scrollbar-hide -mx-4 px-4">
      <div className="flex gap-2 sm:gap-3 pb-1 min-w-max">
        {categories.map((cat) => {
          const isActive = cat.id === activeId;
          return (
            <button
              key={cat.id}
              onClick={() => onChange(cat.id)}
              className={`flex items-center gap-1.5 px-3.5 py-2 sm:px-4 sm:py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-red-500 text-white shadow-md shadow-red-200'
                  : 'bg-white text-gray-600 border border-gray-200 hover:border-red-300 hover:text-red-500'
              }`}
            >
              <span>{cat.icon}</span>
              <span>{cat.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default CategoryTabs;
