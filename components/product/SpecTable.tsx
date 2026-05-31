// components/product/SpecTable.tsx

import type { SpecRow } from '@/types';

interface SpecTableProps {
  specs: SpecRow[];
}

const SpecTable = ({ specs = [] }: SpecTableProps) => {
  if (!specs || specs.length === 0) return null;

  return (
    <div className="bg-white rounded-2xl p-4 space-y-3">
      <h3 className="text-base font-bold text-gray-900">商品参数</h3>
      <dl className="divide-y divide-gray-100">
        {specs.map((s) => (
          <div key={s.label} className="flex py-2 text-sm">
            <dt className="w-20 text-gray-500 shrink-0">{s.label}</dt>
            <dd className="text-gray-900 font-medium">{s.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
};

export default SpecTable;
