// components/SearchBar.tsx

'use client';

import { Search, X } from 'lucide-react';

interface SearchBarProps {
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
}

const SearchBar = ({ value, onChange, placeholder = '搜索商品名称、品牌、标签...' }: SearchBarProps) => {
  return (
    <div className="relative w-full">
      <Search
        size={18}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
      />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-10 pr-10 py-2.5 sm:py-3 bg-gray-100 focus:bg-white border border-transparent focus:border-red-300 rounded-full text-sm sm:text-base text-gray-900 placeholder:text-gray-400 outline-none transition-all"
      />
      {value && (
        <button
          onClick={() => onChange('')}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          aria-label="清空搜索"
        >
          <X size={18} />
        </button>
      )}
    </div>
  );
};

export default SearchBar;
