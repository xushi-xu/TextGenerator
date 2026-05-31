// components/CategoryGrid.tsx

'use client';

import type { Category } from '@/types';

interface CategoryGridProps {
  categories: Category[];
  activeId: string;
  onChange: (id: string) => void;
}

const CategoryGrid = ({ categories, activeId, onChange }: CategoryGridProps) => {
  return (
    <div className="grid grid-cols-6 gap-2 sm:gap-3">
      {categories.map((cat) => {
        const isActive = cat.id === activeId;
        return (
          <button
            key={cat.id}
            onClick={() => onChange(cat.id)}
            className="flex flex-col items-center gap-1.5 group min-w-0"
          >
            <div
              className={`relative w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br ${
                cat.color
              } flex items-center justify-center text-2xl sm:text-3xl transition-all duration-300 shadow-md ${
                isActive
                  ? 'scale-110 ring-4 ring-red-200 shadow-lg'
                  : 'group-hover:scale-105 group-hover:shadow-lg'
              }`}
            >
              <span className="drop-shadow-sm">{cat.icon}</span>
            </div>
            <span
              className={`text-[11px] sm:text-xs font-medium whitespace-nowrap transition-colors ${
                isActive ? 'text-red-500 font-semibold' : 'text-gray-700'
              }`}
            >
              {cat.name}
            </span>
          </button>
        );
      })}
    </div>
  );
};

export default CategoryGrid;
