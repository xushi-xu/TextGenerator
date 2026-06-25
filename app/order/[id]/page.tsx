// app/order/[id]/page.tsx
// 订单详情页 - Server Component + 状态机驱动的动态 UI
// ----------------------------------------------------
// 关键升级：
// 1. 顶部头部根据订单状态切换文案 + 颜色（不再全是"提交成功"）
// 2. 加 OrderProgress：可视化 4 步进度条
// 3. 加 OrderActions：根据状态显示不同操作按钮
// 4. revalidatePath 后这页面会自动重新渲染（Server Action 触发）
// ----------------------------------------------------

import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import {
  CheckCircle2,
  Clock,
  Package,
  Truck,
  XCircle,
  RotateCcw,
  Wallet,
  type LucideProps,
} from 'lucide-react';
import type { ComponentType } from 'react';
import { auth } from '@/auth';
import { getOrder } from '@/lib/orders';
import OrderProgress from '@/components/order/OrderProgress';
import OrderActions from '@/components/order/OrderActions';
import type { OrderStatus } from '@/types';

interface OrderDetailPageProps {
  params: { id: string };
}

interface StatusHeader {
  label: string;
  sub: string;
  icon: ComponentType<LucideProps>;
  /** Tailwind 渐变片段 */
  gradient: string;
}

const STATUS_HEADERS: Record<OrderStatus, StatusHeader> = {
  pending: {
    label: '等待付款',
    sub: '请尽快完成支付，超时订单将自动取消',
    icon: Clock,
    gradient: 'from-orange-500 via-amber-500 to-yellow-500',
  },
  paid: {
    label: '支付成功',
    sub: '已通知商家，正在等待发货',
    icon: CheckCircle2,
    gradient: 'from-blue-500 via-indigo-500 to-violet-500',
  },
  shipped: {
    label: '商品已发货',
    sub: '请耐心等待，签收后请确认',
    icon: Truck,
    gradient: 'from-violet-500 via-purple-500 to-fuchsia-500',
  },
  delivered: {
    label: '交易完成',
    sub: '已签收，售后期内可申请售后',
    icon: CheckCircle2,
    gradient: 'from-emerald-500 via-green-500 to-teal-500',
  },
  settled: {
    label: '订单已结算',
    sub: '货款已结算打款给商家，交易闭环完成',
    icon: Wallet,
    gradient: 'from-teal-500 via-emerald-500 to-green-600',
  },
  refunding: {
    label: '售后处理中',
    sub: '退款申请已提交，正在等待商家审核',
    icon: RotateCcw,
    gradient: 'from-amber-500 via-orange-500 to-yellow-500',
  },
  refunded: {
    label: '退款已完成',
    sub: '款项将原路退回，请留意账户到账',
    icon: Wallet,
    gradient: 'from-rose-500 via-pink-500 to-red-500',
  },
  cancelled: {
    label: '订单已取消',
    sub: '该订单已不可恢复，可以重新下单',
    icon: XCircle,
    gradient: 'from-gray-500 via-gray-600 to-gray-700',
  },
};

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: '待支付',
  paid: '待发货',
  shipped: '待收货',
  delivered: '已签收',
  settled: '已打款',
  refunding: '售后中',
  refunded: '已退款',
  cancelled: '已取消',
};

export default async function OrderDetailPage({ params }: OrderDetailPageProps) {
  // middleware 已确保用户登录，这里 session 必然存在
  const session = await auth();
  if (!session?.user?.id) notFound();

  // getOrder 内部做了所有权校验，别人的订单返回 null
  const order = await getOrder(params.id, session.user.id);
  if (!order) notFound();

  const formattedDate = new Date(order.createdAt).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });

  const header = STATUS_HEADERS[order.status];
  const HeaderIcon = header.icon;

  return (
    <main className="min-h-screen bg-gray-100 pb-8">
      {/* 顶部状态头 - 颜色随状态变 */}
      <div
        className={`bg-gradient-to-br ${header.gradient} text-white px-4 pt-8 pb-12 text-center`}
      >
        <HeaderIcon size={56} className="mx-auto mb-2" />
        <div className="text-2xl font-bold">{header.label}</div>
        <div className="text-sm text-white/90 mt-1">{header.sub}</div>
      </div>

      <div className="max-w-6xl mx-auto px-3 -mt-6 space-y-3">
        {/* 状态进度条 */}
        <OrderProgress status={order.status} />

        {/* 订单信息卡 */}
        <section className="bg-white rounded-2xl p-4 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-500">订单号</span>
            <span className="text-gray-900 font-mono">{order.id}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-500">下单时间</span>
            <span className="text-gray-900">{formattedDate}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-500">订单状态</span>
            <span className="text-orange-500 font-semibold">
              {STATUS_LABELS[order.status]}
            </span>
          </div>
        </section>

        {/* 售后工单（申请过售后才显示） */}
        {order.refund && (
          <section className="bg-amber-50 border border-amber-100 rounded-2xl p-4 space-y-1.5">
            <div className="flex items-center justify-between">
              <div className="text-sm font-bold text-amber-700">售后 / 退款</div>
              <span className="text-xs font-semibold text-amber-600">
                {order.refund.status === 'pending' && '处理中'}
                {order.refund.status === 'approved' && '已同意退款'}
                {order.refund.status === 'rejected' && '已驳回'}
              </span>
            </div>
            <div className="text-sm text-gray-700">
              退款原因：{order.refund.reason}
            </div>
            {order.refund.status === 'rejected' && order.refund.rejectReason && (
              <div className="text-sm text-rose-600">
                驳回理由：{order.refund.rejectReason}
              </div>
            )}
          </section>
        )}

        {/* 结算打款（已结算才显示） */}
        {order.settlement && (
          <section className="bg-teal-50 border border-teal-100 rounded-2xl p-4 space-y-1">
            <div className="text-sm font-bold text-teal-700 mb-1">结算打款</div>
            <div className="flex items-center justify-between text-sm text-gray-700">
              <span>货款金额</span>
              <span>¥{order.settlement.grossAmount.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between text-sm text-gray-700">
              <span>平台手续费（{(order.settlement.feeRate * 100).toFixed(0)}%）</span>
              <span>-¥{order.settlement.fee.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between text-sm font-bold text-teal-700 pt-1 border-t border-teal-100">
              <span>商家实收</span>
              <span>¥{order.settlement.netAmount.toFixed(2)}</span>
            </div>
          </section>
        )}

        {/* 收货地址 */}
        <section className="bg-white rounded-2xl p-4 space-y-1.5">
          <div className="text-sm font-bold text-gray-900 mb-1">收货信息</div>
          <div className="flex gap-2 text-sm">
            <span className="text-gray-900 font-medium">{order.shippingAddress.name}</span>
            <span className="text-gray-600">{order.shippingAddress.phone}</span>
          </div>
          <div className="text-sm text-gray-600">{order.shippingAddress.address}</div>
        </section>

        {/* 商品清单 */}
        <section className="bg-white rounded-2xl p-4 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-gray-900">
            <Package size={16} className="text-red-500" />
            商品清单 (共 {order.items.reduce((s, i) => s + i.quantity, 0)} 件)
          </div>
          <div className="divide-y divide-gray-100">
            {order.items.map((item) => (
              <div key={item.productId} className="flex gap-3 py-3 first:pt-0 last:pb-0">
                <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-gray-50 shrink-0">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div className="text-sm text-gray-900 line-clamp-2">{item.name}</div>
                  <div className="flex items-center justify-between">
                    <span className="text-red-500 font-bold">¥{item.price.toFixed(2)}</span>
                    <span className="text-sm text-gray-500">x{item.quantity}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 总计 */}
        <section className="bg-white rounded-2xl p-4 flex items-center justify-between">
          <span className="text-sm text-gray-600">实付金额</span>
          <span className="text-red-500 font-black text-xl">
            ¥{order.totalPrice.toFixed(2)}
          </span>
        </section>

        {/* 状态机操作按钮 - 根据当前状态动态显示 */}
        <OrderActions orderId={order.id} currentStatus={order.status} />

        {/* 底部辅助导航 */}
        <div className="grid grid-cols-2 gap-3 pt-2">
          <Link
            href="/me/orders"
            className="text-center py-3 bg-white border border-gray-200 text-gray-700 rounded-full font-medium"
          >
            全部订单
          </Link>
          <Link
            href="/"
            className="text-center py-3 bg-gradient-to-r from-red-500 to-orange-500 text-white rounded-full font-bold shadow-md"
          >
            继续购物
          </Link>
        </div>
      </div>
    </main>
  );
}
