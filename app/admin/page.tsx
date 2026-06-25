// app/admin/page.tsx
// 管理后台数据概览页 - Server Component
// ----------------------------------------------------

import Link from 'next/link';
import {
  ChevronRight,
  Package,
  ShoppingBag,
  Wallet,
  XCircle,
} from 'lucide-react';
import { getAllOrdersForAdmin } from '@/lib/orders';
import StatsCard from '@/components/admin/StatsCard';
import type { Order, OrderStatus } from '@/types';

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

export default async function AdminDashboard() {
  const orders = await getAllOrdersForAdmin({ limit: 1000 });

  // === 计算各项指标 ===
  const validOrders = orders.filter(
    (o) => o.status !== 'cancelled' && o.status !== 'refunded'
  );
  // 已收款订单：付款后、未退款（含售后中、已结算）
  const paidOrders = orders.filter((o) =>
    ['paid', 'shipped', 'delivered', 'refunding', 'settled'].includes(o.status)
  );

  const totalRevenue = paidOrders.reduce((s, o) => s + o.totalPrice, 0);
  const pendingCount = orders.filter((o) => o.status === 'pending').length;
  const cancelledCount = orders.filter((o) => o.status === 'cancelled').length;
  const avgOrderValue = validOrders.length
    ? totalRevenue / paidOrders.length
    : 0;

  // 状态分布
  const statusBreakdown = (Object.keys(STATUS_LABEL) as OrderStatus[]).map((s) => ({
    status: s,
    count: orders.filter((o) => o.status === s).length,
  }));

  const recentOrders: Order[] = orders.slice(0, 5);

  return (
    <div className="p-8 max-w-7xl">
      {/* 标题 */}
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">数据概览</h1>
        <p className="text-sm text-slate-500 mt-1">查看核心经营指标</p>
      </header>

      {/* 4 个 KPI 卡 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatsCard
          label="累计销售额"
          value={`¥${totalRevenue.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
          sub={`基于 ${paidOrders.length} 笔已支付订单`}
          icon={Wallet}
          iconColor="text-indigo-500 bg-indigo-50"
          trend={{ value: '12.5%', positive: true }}
        />
        <StatsCard
          label="订单总数"
          value={orders.length}
          sub={`其中 ${validOrders.length} 笔有效订单`}
          icon={ShoppingBag}
          iconColor="text-blue-500 bg-blue-50"
        />
        <StatsCard
          label="待支付订单"
          value={pendingCount}
          sub="需关注催付转化"
          icon={Package}
          iconColor="text-orange-500 bg-orange-50"
        />
        <StatsCard
          label="客单价"
          value={`¥${avgOrderValue.toFixed(0)}`}
          sub={`取消率 ${
            orders.length ? ((cancelledCount / orders.length) * 100).toFixed(1) : 0
          }%`}
          icon={XCircle}
          iconColor="text-rose-500 bg-rose-50"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* 状态分布 */}
        <section className="lg:col-span-1 bg-white rounded-xl p-5 border border-slate-200">
          <h3 className="text-sm font-bold text-slate-900 mb-4">订单状态分布</h3>
          <div className="space-y-3">
            {statusBreakdown.map(({ status, count }) => {
              const pct = orders.length ? (count / orders.length) * 100 : 0;
              return (
                <div key={status} className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded ${STATUS_COLOR[status]}`}
                    >
                      {STATUS_LABEL[status]}
                    </span>
                    <span className="font-mono text-slate-700">
                      {count} ({pct.toFixed(0)}%)
                    </span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 最近订单 */}
        <section className="lg:col-span-2 bg-white rounded-xl border border-slate-200">
          <div className="flex items-center justify-between p-5 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-900">最近订单</h3>
            <Link
              href="/admin/orders"
              className="text-xs text-indigo-500 hover:text-indigo-600 flex items-center"
            >
              查看全部 <ChevronRight size={14} />
            </Link>
          </div>
          {recentOrders.length === 0 ? (
            <div className="p-12 text-center text-sm text-slate-400">
              暂无订单数据 · 去前台下个单试试
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-500 text-xs">
                <tr>
                  <th className="text-left px-5 py-2 font-medium">订单号</th>
                  <th className="text-left px-5 py-2 font-medium">商品</th>
                  <th className="text-right px-5 py-2 font-medium">金额</th>
                  <th className="text-center px-5 py-2 font-medium">状态</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((o) => (
                  <tr
                    key={o.id}
                    className="border-t border-slate-100 hover:bg-slate-50"
                  >
                    <td className="px-5 py-3">
                      <Link
                        href={`/admin/orders/${o.id}`}
                        className="text-indigo-500 hover:text-indigo-600 font-mono text-xs"
                      >
                        {o.id}
                      </Link>
                    </td>
                    <td className="px-5 py-3 text-slate-700 truncate max-w-xs">
                      {o.items[0]?.name}
                      {o.items.length > 1 && (
                        <span className="text-xs text-slate-400">
                          {' '}
                          等 {o.items.length} 件
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-right font-semibold text-slate-900">
                      ¥{o.totalPrice.toFixed(2)}
                    </td>
                    <td className="px-5 py-3 text-center">
                      <span
                        className={`text-xs font-semibold px-2 py-0.5 rounded ${STATUS_COLOR[o.status]}`}
                      >
                        {STATUS_LABEL[o.status]}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>
    </div>
  );
}
