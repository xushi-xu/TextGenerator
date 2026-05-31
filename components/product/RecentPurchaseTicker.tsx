// components/product/RecentPurchaseTicker.tsx

'use client';

import { useEffect, useState } from 'react';
import { Flame } from 'lucide-react';

interface Buyer {
  user: string;
  minutes: number;
  count: number;
}

const MOCK_BUYERS: Buyer[] = [
  { user: '王***先生', minutes: 2, count: 1 },
  { user: '李***女士', minutes: 5, count: 2 },
  { user: '张***先生', minutes: 8, count: 1 },
  { user: '陈***女士', minutes: 12, count: 1 },
  { user: '刘***先生', minutes: 16, count: 3 },
  { user: '杨***女士', minutes: 22, count: 1 },
];

interface RecentPurchaseTickerProps {
  stock: number;
}

const RecentPurchaseTicker = ({ stock }: RecentPurchaseTickerProps) => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % MOCK_BUYERS.length);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  const current = MOCK_BUYERS[index];

  return (
    <div className="bg-gradient-to-r from-orange-50 to-rose-50 border border-orange-200 rounded-xl px-3 py-2 flex items-center justify-between gap-2 overflow-hidden">
      <div className="flex items-center gap-2 min-w-0 flex-1">
        <Flame size={16} className="text-orange-500 shrink-0 animate-pulse" />
        <div key={index} className="text-xs sm:text-sm text-gray-700 truncate animate-fade-in">
          <span className="font-semibold text-orange-600">{current.user}</span>
          <span className="mx-1">在</span>
          <span className="font-medium">{current.minutes} 分钟前</span>
          <span className="mx-1">购买了</span>
          <span className="font-semibold">{current.count} 件</span>
        </div>
      </div>
      {stock <= 30 && (
        <span className="shrink-0 text-[11px] text-red-500 font-bold whitespace-nowrap bg-white/70 px-2 py-0.5 rounded-full">
          仅剩 {stock} 件
        </span>
      )}
    </div>
  );
};

export default RecentPurchaseTicker;
