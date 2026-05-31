// components/admin/StatsCard.tsx
// 概览页的数据卡片
// ----------------------------------------------------

import type { LucideProps } from 'lucide-react';
import type { ComponentType } from 'react';

interface StatsCardProps {
  label: string;
  value: string | number;
  sub?: string;
  icon: ComponentType<LucideProps>;
  iconColor?: string;
  trend?: { value: string; positive: boolean };
}

const StatsCard = ({
  label,
  value,
  sub,
  icon: Icon,
  iconColor = 'text-indigo-500 bg-indigo-50',
  trend,
}: StatsCardProps) => {
  return (
    <div className="bg-white rounded-xl p-5 border border-slate-200">
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${iconColor}`}>
          <Icon size={18} />
        </div>
        {trend && (
          <span
            className={`text-xs font-semibold ${
              trend.positive ? 'text-green-500' : 'text-red-500'
            }`}
          >
            {trend.positive ? '↑' : '↓'} {trend.value}
          </span>
        )}
      </div>
      <div className="text-2xl font-black text-slate-900">{value}</div>
      <div className="text-sm text-slate-500 mt-1">{label}</div>
      {sub && <div className="text-xs text-slate-400 mt-0.5">{sub}</div>}
    </div>
  );
};

export default StatsCard;
