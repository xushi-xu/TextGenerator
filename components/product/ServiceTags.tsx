// components/product/ServiceTags.tsx

import { ShieldCheck, RefreshCw, Truck, Zap, type LucideProps } from 'lucide-react';
import type { ComponentType } from 'react';

interface ServiceItem {
  icon: ComponentType<LucideProps>;
  label: string;
  sub: string;
}

const SERVICES: ServiceItem[] = [
  { icon: ShieldCheck, label: '正品保障', sub: '官方授权' },
  { icon: RefreshCw, label: '7天无理由', sub: '放心购物' },
  { icon: Truck, label: '全场包邮', sub: '免运费' },
  { icon: Zap, label: '闪电发货', sub: '24h 内' },
];

const ServiceTags = () => {
  return (
    <div className="bg-white rounded-2xl p-3 sm:p-4 grid grid-cols-4 gap-2">
      {SERVICES.map(({ icon: Icon, label, sub }) => (
        <div key={label} className="flex flex-col items-center text-center gap-1">
          <div className="w-8 h-8 rounded-full bg-red-50 text-red-500 flex items-center justify-center">
            <Icon size={16} />
          </div>
          <div className="text-[11px] sm:text-xs font-medium text-gray-900 whitespace-nowrap">{label}</div>
          <div className="text-[10px] text-gray-400 whitespace-nowrap">{sub}</div>
        </div>
      ))}
    </div>
  );
};

export default ServiceTags;
