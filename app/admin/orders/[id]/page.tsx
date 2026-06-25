// app/admin/orders/[id]/page.tsx
// 管理员视角的订单详情 - 含强制改状态操作

import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { getOrderForAdmin } from '@/lib/orders';
import AdminOrderActions from '@/components/admin/AdminOrderActions';
import type { OrderStatus } from '@/types';

const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: '待支付',
  paid: '待发货',
  shipped: '待收货',
  delivered: '已签收',
  settled: '已打款',
  refunding: '售后中',
  refunded: '已退款',
  cancelled: '已取消',
};

const STATUS_COLOR: Record<OrderStatus, string> = {
  pending: 'text-orange-500 bg-orange-50',
  paid: 'text-blue-500 bg-blue-50',
  shipped: 'text-violet-500 bg-violet-50',
  delivered: 'text-green-500 bg-green-50',
  settled: 'text-teal-600 bg-teal-50',
  refunding: 'text-amber-600 bg-amber-50',
  refunded: 'text-rose-500 bg-rose-50',
  cancelled: 'text-slate-500 bg-slate-100',
};

export default async function AdminOrderDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const order = await getOrderForAdmin(params.id);
  if (!order) notFound();

  const formattedDate = new Date(order.createdAt).toLocaleString('zh-CN');

  return (
    <div className="p-8 max-w-5xl">
      <Link
        href="/admin/orders"
        className="inline-flex items-center text-sm text-slate-500 hover:text-indigo-600 mb-4"
      >
        <ArrowLeft size={14} className="mr-1" />
        返回订单列表
      </Link>

      <header className="flex items-start justify-between mb-6">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-slate-900">订单详情</h1>
            <span
              className={`text-sm font-semibold px-2.5 py-1 rounded ${STATUS_COLOR[order.status]}`}
            >
              {STATUS_LABEL[order.status]}
            </span>
          </div>
          <p className="text-sm text-slate-500 mt-1 font-mono">{order.id}</p>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* 左侧主信息 */}
        <div className="lg:col-span-2 space-y-4">
          {/* 收货信息 */}
          <section className="bg-white rounded-xl p-5 border border-slate-200">
            <h3 className="text-sm font-bold text-slate-900 mb-3">收货信息</h3>
            <dl className="grid grid-cols-3 gap-y-2 text-sm">
              <dt className="text-slate-500">收货人</dt>
              <dd className="col-span-2 text-slate-900">{order.shippingAddress.name}</dd>
              <dt className="text-slate-500">手机号</dt>
              <dd className="col-span-2 text-slate-900">{order.shippingAddress.phone}</dd>
              <dt className="text-slate-500">收货地址</dt>
              <dd className="col-span-2 text-slate-900">{order.shippingAddress.address}</dd>
            </dl>
          </section>

          {/* 商品列表 */}
          <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <h3 className="text-sm font-bold text-slate-900 px-5 pt-5 mb-3">商品清单</h3>
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-500 text-xs">
                <tr>
                  <th className="text-left px-5 py-2 font-medium">商品</th>
                  <th className="text-right px-5 py-2 font-medium">单价</th>
                  <th className="text-right px-5 py-2 font-medium">数量</th>
                  <th className="text-right px-5 py-2 font-medium">小计</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((item) => (
                  <tr key={item.productId} className="border-t border-slate-100">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="relative w-10 h-10 rounded bg-slate-50 overflow-hidden shrink-0">
                          <Image src={item.image} alt={item.name} fill sizes="40px" className="object-cover" />
                        </div>
                        <span className="text-slate-900">{item.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-right text-slate-700">¥{item.price.toFixed(2)}</td>
                    <td className="px-5 py-3 text-right text-slate-700">×{item.quantity}</td>
                    <td className="px-5 py-3 text-right font-semibold">
                      ¥{(item.price * item.quantity).toFixed(2)}
                    </td>
                  </tr>
                ))}
                <tr className="border-t border-slate-200 bg-slate-50">
                  <td colSpan={3} className="px-5 py-3 text-right text-slate-700 font-medium">
                    实付总计
                  </td>
                  <td className="px-5 py-3 text-right text-red-500 font-black text-base">
                    ¥{order.totalPrice.toFixed(2)}
                  </td>
                </tr>
              </tbody>
            </table>
          </section>
        </div>

        {/* 右侧操作区 */}
        <div className="space-y-4">
          {/* 订单信息 */}
          <section className="bg-white rounded-xl p-5 border border-slate-200">
            <h3 className="text-sm font-bold text-slate-900 mb-3">订单信息</h3>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500">下单时间</dt>
                <dd className="text-slate-900 text-xs">{formattedDate}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">用户 ID</dt>
                <dd className="text-slate-900 font-mono text-xs">{order.userId}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">商品数</dt>
                <dd className="text-slate-900">
                  {order.items.reduce((s, i) => s + i.quantity, 0)} 件
                </dd>
              </div>
            </dl>
          </section>

          {/* 售后工单 */}
          {order.refund && (
            <section className="bg-white rounded-xl p-5 border border-amber-200">
              <h3 className="text-sm font-bold text-amber-700 mb-3">售后工单</h3>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-slate-500">处理状态</dt>
                  <dd className="text-slate-900">
                    {order.refund.status === 'pending' && '待处理'}
                    {order.refund.status === 'approved' && '已同意退款'}
                    {order.refund.status === 'rejected' && '已驳回'}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500 mb-1">退款原因</dt>
                  <dd className="text-slate-900">{order.refund.reason}</dd>
                </div>
                {order.refund.rejectReason && (
                  <div>
                    <dt className="text-slate-500 mb-1">驳回理由</dt>
                    <dd className="text-rose-600">{order.refund.rejectReason}</dd>
                  </div>
                )}
              </dl>
            </section>
          )}

          {/* 结算打款 */}
          {order.settlement && (
            <section className="bg-white rounded-xl p-5 border border-teal-200">
              <h3 className="text-sm font-bold text-teal-700 mb-3">结算打款</h3>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-slate-500">货款金额</dt>
                  <dd className="text-slate-900">¥{order.settlement.grossAmount.toFixed(2)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">
                    手续费（{(order.settlement.feeRate * 100).toFixed(0)}%）
                  </dt>
                  <dd className="text-slate-900">-¥{order.settlement.fee.toFixed(2)}</dd>
                </div>
                <div className="flex justify-between font-bold text-teal-700 pt-1 border-t border-slate-100">
                  <dt>商家实收</dt>
                  <dd>¥{order.settlement.netAmount.toFixed(2)}</dd>
                </div>
              </dl>
            </section>
          )}

          {/* 状态变更 */}
          <section className="bg-white rounded-xl p-5 border border-slate-200">
            <h3 className="text-sm font-bold text-slate-900 mb-3">状态操作</h3>
            <AdminOrderActions orderId={order.id} currentStatus={order.status} />
          </section>
        </div>
      </div>
    </div>
  );
}
