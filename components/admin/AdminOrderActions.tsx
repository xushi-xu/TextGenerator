// components/admin/AdminOrderActions.tsx
// 管理员订单操作 - 强制改状态、不受用户视角约束
// ----------------------------------------------------

'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { adminUpdateOrderStatus } from '@/lib/actions';
import type { OrderStatus } from '@/types';

interface AdminOrderActionsProps {
  orderId: string;
  currentStatus: OrderStatus;
}

const TRANSITIONS: Record<OrderStatus, { to: OrderStatus; label: string; color: string }[]> = {
  pending: [
    { to: 'paid', label: '标记为已支付', color: 'bg-blue-500 hover:bg-blue-600' },
    { to: 'cancelled', label: '取消订单', color: 'bg-slate-500 hover:bg-slate-600' },
  ],
  paid: [
    { to: 'shipped', label: '标记为已发货', color: 'bg-violet-500 hover:bg-violet-600' },
    { to: 'cancelled', label: '取消订单', color: 'bg-slate-500 hover:bg-slate-600' },
  ],
  shipped: [
    { to: 'delivered', label: '标记为已签收', color: 'bg-green-500 hover:bg-green-600' },
  ],
  delivered: [],
  cancelled: [],
};

const AdminOrderActions = ({ orderId, currentStatus }: AdminOrderActionsProps) => {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleTransition = (to: OrderStatus) => {
    if (!confirm(`确定将订单状态变更为「${to}」吗？`)) return;

    startTransition(async () => {
      const result = await adminUpdateOrderStatus(orderId, to);
      if (!result.ok) {
        alert(result.error);
        return;
      }
      router.refresh(); // SC 重新执行，拿到新状态
    });
  };

  const transitions = TRANSITIONS[currentStatus];

  if (transitions.length === 0) {
    return (
      <div className="text-xs text-slate-400 italic">
        终止状态，无可用操作
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {transitions.map((t) => (
        <button
          key={t.to}
          onClick={() => handleTransition(t.to)}
          disabled={isPending}
          className={`px-4 py-2 ${t.color} text-white text-sm font-medium rounded-lg shadow-sm disabled:opacity-50 disabled:cursor-wait transition-colors`}
        >
          {isPending ? '处理中...' : t.label}
        </button>
      ))}
    </div>
  );
};

export default AdminOrderActions;
