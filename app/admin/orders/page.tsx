// app/admin/orders/page.tsx
// 全局订单管理列表 - SC + URL 状态筛选
// ----------------------------------------------------

import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { getAllOrdersForAdmin } from '@/lib/orders';
import type { OrderStatus } from '@/types';

interface OrdersPageProps {
  searchParams: { status?: string };
}

const TABS: { key: OrderStatus | 'all'; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'pending', label: '待支付' },
  { key: 'paid', label: '待发货' },
  { key: 'shipped', label: '待收货' },
  { key: 'delivered', label: '已签收' },
  { key: 'refunding', label: '售后中' },
  { key: 'settled', label: '已打款' },
  { key: 'refunded', label: '已退款' },
  { key: 'cancelled', label: '已取消' },
];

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

const VALID = new Set<OrderStatus>([
  'pending',
  'paid',
  'shipped',
  'delivered',
  'settled',
  'refunding',
  'refunded',
  'cancelled',
]);

export default async function AdminOrdersPage({ searchParams }: OrdersPageProps) {
  const statusParam = searchParams.status as OrderStatus | undefined;
  const status = statusParam && VALID.has(statusParam) ? statusParam : undefined;
  const activeKey = status ?? 'all';

  const orders = await getAllOrdersForAdmin({ status, limit: 200 });

  return (
    <div className="p-8 max-w-7xl">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">订单管理</h1>
        <p className="text-sm text-slate-500 mt-1">查看和处理所有用户的订单</p>
      </header>

      {/* 状态 Tab */}
      <div className="flex gap-1 mb-4 bg-white rounded-lg p-1 border border-slate-200 w-fit">
        {TABS.map((tab) => {
          const isActive = tab.key === activeKey;
          const href = tab.key === 'all' ? '/admin/orders' : `/admin/orders?status=${tab.key}`;
          return (
            <Link
              key={tab.key}
              href={href}
              className={`px-4 py-1.5 rounded-md text-sm transition-colors ${
                isActive
                  ? 'bg-indigo-600 text-white font-semibold'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      {/* 订单表格 */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {orders.length === 0 ? (
          <div className="p-16 text-center text-sm text-slate-400">
            暂无订单
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
              <tr>
                <th className="text-left px-5 py-3 font-medium">订单号</th>
                <th className="text-left px-5 py-3 font-medium">用户</th>
                <th className="text-left px-5 py-3 font-medium">商品</th>
                <th className="text-right px-5 py-3 font-medium">金额</th>
                <th className="text-center px-5 py-3 font-medium">状态</th>
                <th className="text-left px-5 py-3 font-medium">下单时间</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr
                  key={o.id}
                  className="border-t border-slate-100 hover:bg-slate-50 transition-colors"
                >
                  <td className="px-5 py-3 font-mono text-xs text-slate-700">{o.id}</td>
                  <td className="px-5 py-3 text-slate-700">
                    <div className="text-xs">{o.shippingAddress.name}</div>
                    <div className="text-[11px] text-slate-400">{o.shippingAddress.phone}</div>
                  </td>
                  <td className="px-5 py-3 text-slate-700 max-w-xs">
                    <div className="truncate">{o.items[0]?.name}</div>
                    {o.items.length > 1 && (
                      <div className="text-xs text-slate-400">等 {o.items.length} 件</div>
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
                  <td className="px-5 py-3 text-xs text-slate-500">
                    {new Date(o.createdAt).toLocaleString('zh-CN', {
                      month: '2-digit',
                      day: '2-digit',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </td>
                  <td className="px-5 py-3">
                    <Link
                      href={`/admin/orders/${o.id}`}
                      className="text-indigo-500 hover:text-indigo-600 flex items-center text-xs"
                    >
                      详情 <ChevronRight size={14} />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="mt-4 text-xs text-slate-400">
        共 {orders.length} 条
        {status && ` · 筛选：${STATUS_LABEL[status]}`}
      </div>
    </div>
  );
}
