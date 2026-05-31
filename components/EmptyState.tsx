// components/EmptyState.tsx

import { PackageSearch } from 'lucide-react';

interface EmptyStateProps {
  keyword?: string;
  onReset?: () => void;
}

const EmptyState = ({ keyword, onReset }: EmptyStateProps) => {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <PackageSearch size={64} className="text-gray-300 mb-4" />
      <h3 className="text-base sm:text-lg font-semibold text-gray-700 mb-1">没找到相关商品</h3>
      <p className="text-sm text-gray-500 mb-4">
        {keyword ? (
          <>
            没有匹配 <span className="font-medium text-gray-700">&quot;{keyword}&quot;</span> 的商品，换个关键词试试？
          </>
        ) : (
          '当前分类下还没有商品'
        )}
      </p>
      {onReset && (
        <button
          onClick={onReset}
          className="text-sm text-red-500 hover:text-red-600 font-medium"
        >
          重置筛选条件
        </button>
      )}
    </div>
  );
};

export default EmptyState;
