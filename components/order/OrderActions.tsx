// components/order/OrderActions.tsx
// 订单操作按钮区 - 客户端组件
// ----------------------------------------------------
// 关键设计：
// 1. 根据 currentStatus 条件渲染不同按钮
//    - pending  → [取消订单] [立即支付]
//    - paid     → [模拟发货]（演示用）
//    - shipped  → [确认收货]
//    - delivered/cancelled → [再次购买]
// 2. 用 useTransition 包裹 Server Action 调用
//    → 自动追踪 pending 状态、防止双击
// 3. confirm() 兜底防误触：取消、确认收货等关键操作
// ----------------------------------------------------

'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  cancelOrder,
  confirmDelivery,
  payOrder,
  requestRefundAction,
  shipOrder,
} from '@/lib/actions';
import ReasonModal from './ReasonModal';
import type { ActionResult, OrderStatus } from '@/types';

interface OrderActionsProps {
  orderId: string;
  currentStatus: OrderStatus;
}

/** 常见售后原因，弹窗里点一下即填入 */
const REFUND_PRESETS = [
  '不想要了 / 拍错了',
  '商品质量问题',
  '与描述不符',
  '发货太慢',
  '商家协商一致退款',
];

const OrderActions = ({ orderId, currentStatus }: OrderActionsProps) => {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [refundOpen, setRefundOpen] = useState(false);

  // 通用：执行一个 Action，处理 pending + 错误
  const run = (
    action: (id: string) => Promise<ActionResult<{ status: OrderStatus }>>,
    confirmText?: string
  ) => {
    if (confirmText && !confirm(confirmText)) return;

    startTransition(async () => {
      const result = await action(orderId);
      if (!result.ok) {
        alert(result.error);
        return;
      }
      // Server Action 已 revalidatePath → SC 重新渲染，无需手动操作
    });
  };

  // 申请售后：提交退款原因（由弹窗回调触发）
  const submitRefund = (reason: string) => {
    startTransition(async () => {
      const result = await requestRefundAction(orderId, reason);
      if (!result.ok) {
        alert(result.error);
        return;
      }
      setRefundOpen(false); // 成功后关闭弹窗
    });
  };

  // 申请售后按钮（paid / shipped / delivered 共用）
  const refundButton = (
    <button
      onClick={() => setRefundOpen(true)}
      disabled={isPending}
      className="px-5 py-2 border border-amber-300 text-amber-600 rounded-full text-sm font-semibold hover:bg-amber-50 disabled:opacity-50 disabled:cursor-wait"
    >
      申请售后
    </button>
  );

  // 售后原因弹窗（各状态分支都会用到，统一挂在最外层）
  const refundModal = (
    <ReasonModal
      open={refundOpen}
      title="申请售后 / 退款"
      description="请选择或填写退款原因，提交后商家将尽快为您处理"
      presets={REFUND_PRESETS}
      placeholder="补充说明你遇到的问题…"
      confirmText="提交申请"
      confirmColor="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600"
      loading={isPending}
      onConfirm={submitRefund}
      onClose={() => setRefundOpen(false)}
    />
  );

  // 售后处理中：买家无可操作，仅提示
  if (currentStatus === 'refunding') {
    return (
      <div className="bg-white rounded-2xl p-4 text-center text-sm text-amber-600 font-medium">
        ⏳ 售后申请处理中，请耐心等待商家审核
      </div>
    );
  }

  // 终止状态：再次购买（跳首页）
  if (
    currentStatus === 'delivered' ||
    currentStatus === 'cancelled' ||
    currentStatus === 'settled' ||
    currentStatus === 'refunded'
  ) {
    return (
      <>
        <div className="bg-white rounded-2xl p-4 flex justify-end gap-2">
          {/* 已签收仍在售后期内，可申请售后 */}
          {currentStatus === 'delivered' && refundButton}
          <button
            onClick={() => router.push('/')}
            className="px-5 py-2 bg-gray-100 text-gray-700 rounded-full text-sm font-semibold hover:bg-gray-200"
          >
            再次购买
          </button>
        </div>
        {currentStatus === 'delivered' && refundModal}
      </>
    );
  }

  // 中间状态：根据当前状态显示对应按钮
  return (
    <>
    <div className="bg-white rounded-2xl p-4 flex justify-end gap-2">
      {currentStatus === 'pending' && (
        <>
          <button
            onClick={() => run(cancelOrder, '确定取消该订单吗？')}
            disabled={isPending}
            className="px-5 py-2 border border-gray-300 text-gray-700 rounded-full text-sm font-semibold hover:bg-gray-50 disabled:opacity-50 disabled:cursor-wait"
          >
            取消订单
          </button>
          {/* 「立即支付」改为跳转支付宝收银台页 */}
          <button
            onClick={() => router.push(`/payment/${orderId}`)}
            className="px-6 py-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-full text-sm font-bold shadow-md"
          >
            🟦 支付宝支付
          </button>
        </>
      )}

      {currentStatus === 'paid' && (
        <>
          <button
            onClick={() => run(cancelOrder, '确定取消该订单吗？')}
            disabled={isPending}
            className="px-5 py-2 border border-gray-300 text-gray-700 rounded-full text-sm font-semibold hover:bg-gray-50 disabled:opacity-50"
          >
            取消订单
          </button>
          {refundButton}
          <button
            onClick={() => run(shipOrder)}
            disabled={isPending}
            className="px-5 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-full text-sm font-semibold shadow-sm disabled:opacity-50"
          >
            {isPending ? '处理中...' : '🚚 模拟发货'}
          </button>
        </>
      )}

      {currentStatus === 'shipped' && (
        <>
          {refundButton}
          <button
            onClick={() => run(confirmDelivery, '确认已收到货？确认后无法撤销。')}
            disabled={isPending}
            className="px-6 py-2 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white rounded-full text-sm font-bold shadow-md disabled:opacity-50"
          >
            {isPending ? '处理中...' : '确认收货'}
          </button>
        </>
      )}
    </div>
    {(currentStatus === 'paid' || currentStatus === 'shipped') && refundModal}
    </>
  );
};

export default OrderActions;
