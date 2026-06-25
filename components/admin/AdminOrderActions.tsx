// components/admin/AdminOrderActions.tsx
// 管理员订单操作 - 强制改状态、审核售后、结算打款
// ----------------------------------------------------
// 三类操作：
//   1. transition   —— 普通状态机流转（标记已支付 / 发货 / 签收 / 取消）
//   2. settle       —— 结算打款（delivered → settled，写 settlement 字段）
//   3. refund 审核  —— 同意 / 驳回退款（refunding → refunded / 回滚）
// ----------------------------------------------------

'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  adminUpdateOrderStatus,
  adminApproveRefund,
  adminRejectRefund,
  adminSettleOrder,
} from '@/lib/actions';
import ReasonModal from '@/components/order/ReasonModal';
import type { ActionResult, OrderStatus } from '@/types';

/** 常见驳回理由 */
const REJECT_PRESETS = [
  '商品已签收且无质量问题',
  '已超过售后时效',
  '不符合退款条件',
  '需补充凭证后再申请',
];

interface AdminOrderActionsProps {
  orderId: string;
  currentStatus: OrderStatus;
}

type ActionKind = 'transition' | 'settle' | 'approveRefund' | 'rejectRefund';

interface ActionButton {
  kind: ActionKind;
  /** kind === 'transition' 时的目标状态 */
  to?: OrderStatus;
  label: string;
  color: string;
}

const ACTIONS: Record<OrderStatus, ActionButton[]> = {
  pending: [
    { kind: 'transition', to: 'paid', label: '标记为已支付', color: 'bg-blue-500 hover:bg-blue-600' },
    { kind: 'transition', to: 'cancelled', label: '取消订单', color: 'bg-slate-500 hover:bg-slate-600' },
  ],
  paid: [
    { kind: 'transition', to: 'shipped', label: '标记为已发货', color: 'bg-violet-500 hover:bg-violet-600' },
    { kind: 'transition', to: 'cancelled', label: '取消订单', color: 'bg-slate-500 hover:bg-slate-600' },
  ],
  shipped: [
    { kind: 'transition', to: 'delivered', label: '标记为已签收', color: 'bg-green-500 hover:bg-green-600' },
  ],
  delivered: [
    { kind: 'settle', label: '结算打款给商家', color: 'bg-teal-600 hover:bg-teal-700' },
  ],
  refunding: [
    { kind: 'approveRefund', label: '同意退款', color: 'bg-rose-500 hover:bg-rose-600' },
    { kind: 'rejectRefund', label: '驳回退款', color: 'bg-slate-500 hover:bg-slate-600' },
  ],
  settled: [],
  refunded: [],
  cancelled: [],
};

const AdminOrderActions = ({ orderId, currentStatus }: AdminOrderActionsProps) => {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [rejectOpen, setRejectOpen] = useState(false);

  // 统一执行一个 Action：处理 pending / 错误 / 刷新
  const exec = (
    call: () => Promise<ActionResult<{ status: OrderStatus }>>,
    onSuccess?: () => void
  ) => {
    startTransition(async () => {
      const result = await call();
      if (!result.ok) {
        alert(result.error);
        return;
      }
      onSuccess?.();
      router.refresh(); // SC 重新执行，拿到新状态
    });
  };

  const dispatch = (btn: ActionButton) => {
    switch (btn.kind) {
      case 'transition':
        if (!confirm(`确定将订单状态变更为「${btn.label}」吗？`)) return;
        exec(() => adminUpdateOrderStatus(orderId, btn.to!));
        break;
      case 'settle':
        if (!confirm('确定向商家结算打款吗？将从货款中扣除平台手续费。')) return;
        exec(() => adminSettleOrder(orderId));
        break;
      case 'approveRefund':
        if (!confirm('确定同意该笔退款吗？同意后订单将关闭。')) return;
        exec(() => adminApproveRefund(orderId));
        break;
      case 'rejectRefund':
        // 驳回需要填理由 → 打开弹窗
        setRejectOpen(true);
        break;
    }
  };

  const actions = ACTIONS[currentStatus];

  if (actions.length === 0) {
    return (
      <div className="text-xs text-slate-400 italic">
        终止状态，无可用操作
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {actions.map((btn) => (
        <button
          key={btn.kind + (btn.to ?? '')}
          onClick={() => dispatch(btn)}
          disabled={isPending}
          className={`px-4 py-2 ${btn.color} text-white text-sm font-medium rounded-lg shadow-sm disabled:opacity-50 disabled:cursor-wait transition-colors`}
        >
          {isPending ? '处理中...' : btn.label}
        </button>
      ))}

      {/* 驳回退款理由弹窗 */}
      <ReasonModal
        open={rejectOpen}
        title="驳回退款申请"
        description="请填写驳回理由，买家将看到该说明"
        presets={REJECT_PRESETS}
        placeholder="说明驳回原因…"
        confirmText="确认驳回"
        confirmColor="bg-slate-600 hover:bg-slate-700"
        loading={isPending}
        onConfirm={(reason) =>
          exec(
            () => adminRejectRefund(orderId, reason),
            () => setRejectOpen(false)
          )
        }
        onClose={() => setRejectOpen(false)}
      />
    </div>
  );
};

export default AdminOrderActions;
