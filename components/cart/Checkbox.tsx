// components/cart/Checkbox.tsx

import { Check } from 'lucide-react';

interface CheckboxProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  size?: number;
  className?: string;
}

const Checkbox = ({ checked, onChange, size = 18, className = '' }: CheckboxProps) => {
  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        onChange(!checked);
      }}
      className={`shrink-0 ${className}`}
      aria-label={checked ? '取消选中' : '选中'}
    >
      <div
        className={`flex items-center justify-center rounded-full transition-all border-2 ${
          checked ? 'bg-red-500 border-red-500' : 'bg-white border-gray-300 hover:border-red-400'
        }`}
        style={{ width: size, height: size }}
      >
        {checked && <Check size={size - 6} className="text-white" strokeWidth={3.5} />}
      </div>
    </button>
  );
};

export default Checkbox;
