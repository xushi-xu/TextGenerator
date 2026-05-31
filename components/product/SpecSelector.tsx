// components/product/SpecSelector.tsx

'use client';

import { useState } from 'react';
import { Check } from 'lucide-react';

interface SpecSelectorProps {
  label?: string;
  options: string[];
}

const SpecSelector = ({ label = '颜色', options = [] }: SpecSelectorProps) => {
  const [selected, setSelected] = useState<string | undefined>(options[0]);

  if (!options || options.length === 0) return null;

  return (
    <div className="bg-white rounded-2xl p-4 space-y-3">
      <div className="flex items-baseline gap-2">
        <span className="text-sm text-gray-500">{label}</span>
        <span className="text-sm font-semibold text-gray-900">{selected}</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const isSelected = opt === selected;
          return (
            <button
              key={opt}
              onClick={() => setSelected(opt)}
              className={`relative px-3.5 py-2 rounded-lg text-sm transition-all ${
                isSelected
                  ? 'bg-red-50 border-2 border-red-500 text-red-600 font-semibold'
                  : 'bg-gray-50 border-2 border-transparent text-gray-700 hover:border-gray-200'
              }`}
            >
              {opt}
              {isSelected && (
                <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white rounded-full p-0.5">
                  <Check size={10} strokeWidth={3} />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default SpecSelector;
