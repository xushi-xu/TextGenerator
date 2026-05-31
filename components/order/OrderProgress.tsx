// components/order/OrderProgress.tsx
// 订单状态可视化进度条 - 纯 Server Component
// ----------------------------------------------------
// 4 步进度条：下单 → 付款 → 发货 → 签收
// 已取消订单单独显示一个「已取消」chip，不显示步骤
// ----------------------------------------------------

import { Check, X } from 'lucide-react';
import type { OrderStatus } from '@/types';

interface OrderProgressProps {
  status: OrderStatus;
}

interface Step {
  key: OrderStatus;
  label: string;
}

const STEPS: Step[] = [
  { key: 'pending', label: '已下单' },
  { key: 'paid', label: '已付款' },
  { key: 'shipped', label: '已发货' },
  { key: 'delivered', label: '已签收' },
];

// 当前状态在步骤数组中的索引（用来判断哪些已完成）
const STATUS_INDEX: Record<OrderStatus, number> = {
  pending: 0,
  paid: 1,
  shipped: 2,
  delivered: 3,
  cancelled: -1, // 单独处理
};

const OrderProgress = ({ status }: OrderProgressProps) => {
  // 取消状态：单独的视觉
  if (status === 'cancelled') {
    return (
      <div className="bg-white rounded-2xl p-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-gray-200 text-gray-500 flex items-center justify-center">
          <X size={20} strokeWidth={2.5} />
        </div>
        <div>
          <div className="text-sm font-bold text-gray-700">订单已取消</div>
          <div className="text-xs text-gray-400">如需重新下单请回到购物车</div>
        </div>
      </div>
    );
  }

  const currentIdx = STATUS_INDEX[status];

  return (
    <div className="bg-white rounded-2xl p-4">
      <div className="flex items-center">
        {STEPS.map((step, idx) => {
          const isCompleted = idx <= currentIdx;
          const isCurrent = idx === currentIdx;
          const isLast = idx === STEPS.length - 1;

          return (
            <div key={step.key} className="flex items-center flex-1 last:flex-initial">
              {/* 圆点 */}
              <div className="flex flex-col items-center gap-1 shrink-0">
                <div
                  className={`
                    w-8 h-8 rounded-full flex items-center justify-center
                    text-xs font-bold transition-all
                    ${
                      isCompleted
                        ? 'bg-gradient-to-br from-red-500 to-orange-500 text-white shadow-md shadow-red-200'
                        : 'bg-gray-100 text-gray-400'
                    }
                    ${isCurrent ? 'ring-4 ring-red-100' : ''}
                  `}
                >
                  {isCompleted ? <Check size={14} strokeWidth={3} /> : idx + 1}
                </div>
                <div
                  className={`text-[11px] whitespace-nowrap ${
                    isCompleted ? 'text-red-500 font-semibold' : 'text-gray-400'
                  }`}
                >
                  {step.label}
                </div>
              </div>

              {/* 连接线（最后一个不画） */}
              {!isLast && (
                <div className="flex-1 h-0.5 mx-1 -mt-4">
                  <div
                    className={`h-full rounded-full ${
                      idx < currentIdx
                        ? 'bg-gradient-to-r from-red-500 to-orange-500'
                        : 'bg-gray-200'
                    }`}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default OrderProgress;
