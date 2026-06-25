// components/order/OrderProgress.tsx
// 订单状态可视化进度条 - 纯 Server Component
// ----------------------------------------------------
// 5 步进度条：下单 → 付款 → 发货 → 签收 → 打款
// 取消 / 售后中 / 已退款 三类订单单独显示状态 chip，不走步骤条
// ----------------------------------------------------

import { Check, X, RotateCcw, Wallet, type LucideProps } from 'lucide-react';
import type { ComponentType } from 'react';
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
  { key: 'settled', label: '已打款' },
];

// 当前状态在步骤数组中的索引（用来判断哪些已完成）
const STATUS_INDEX: Record<OrderStatus, number> = {
  pending: 0,
  paid: 1,
  shipped: 2,
  delivered: 3,
  settled: 4,
  cancelled: -1, // 单独处理
  refunding: -1, // 单独处理
  refunded: -1, // 单独处理
};

// 非步骤条状态：单独的 chip 视觉
const CHIP_STATUS: Partial<
  Record<
    OrderStatus,
    { icon: ComponentType<LucideProps>; tone: string; title: string; sub: string }
  >
> = {
  cancelled: {
    icon: X,
    tone: 'bg-gray-200 text-gray-500',
    title: '订单已取消',
    sub: '如需重新下单请回到购物车',
  },
  refunding: {
    icon: RotateCcw,
    tone: 'bg-amber-100 text-amber-600',
    title: '售后处理中',
    sub: '退款申请已提交，正在等待商家处理',
  },
  refunded: {
    icon: Wallet,
    tone: 'bg-rose-100 text-rose-600',
    title: '退款已完成',
    sub: '款项将原路退回，请留意账户到账',
  },
};

const OrderProgress = ({ status }: OrderProgressProps) => {
  // 取消 / 售后中 / 已退款：单独的 chip 视觉
  const chip = CHIP_STATUS[status];
  if (chip) {
    const ChipIcon = chip.icon;
    return (
      <div className="bg-white rounded-2xl p-4 flex items-center gap-3">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${chip.tone}`}>
          <ChipIcon size={20} strokeWidth={2.5} />
        </div>
        <div>
          <div className="text-sm font-bold text-gray-700">{chip.title}</div>
          <div className="text-xs text-gray-400">{chip.sub}</div>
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
