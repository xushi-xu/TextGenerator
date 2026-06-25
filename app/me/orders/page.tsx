// app/me/orders/page.tsx
// 订单列表页 - 纯 Server Component
// ----------------------------------------------------
// 架构亮点：
// 1. 接收 searchParams.status，按状态筛选订单
// 2. Tab 用 <Link href="?status=xxx"> → URL 变 → SC 自动重新请求
// 3. 无任何 'use client' → 整页零 JS，HTML 直接渲染
// 4. 用 Promise.all 并行：列表 + 角标统计
// ----------------------------------------------------

import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowLeft, PackageOpen } from 'lucide-react';
import { auth } from '@/auth';
import { getAllOrders, getOrderCountByStatus } from '@/lib/orders';
import OrderCard from '@/components/order/OrderCard';
import type { OrderStatus } from '@/types';

interface OrdersPageProps {
  searchParams: { status?: string };
}

interface TabConfig {
  key: OrderStatus | 'all';
  label: string;
}

const TABS: TabConfig[] = [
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

const VALID_STATUSES: ReadonlySet<OrderStatus> = new Set([
  'pending',
  'paid',
  'shipped',
  'delivered',
  'settled',
  'refunding',
  'refunded',
  'cancelled',
]);

export default async function OrdersPage({ searchParams }: OrdersPageProps) {
  const session = await auth();
  if (!session?.user?.id) redirect('/login?callbackUrl=/me/orders');
  const userId = session.user.id;

  const statusParam = searchParams.status as OrderStatus | undefined;
  const status = statusParam && VALID_STATUSES.has(statusParam) ? statusParam : undefined;
  const activeKey: OrderStatus | 'all' = status ?? 'all';

  const [orders, counts] = await Promise.all([
    getAllOrders({ status, userId }),
    getOrderCountByStatus(userId),
  ]);

  return (
    <main className="min-h-screen bg-gray-100">
      {/* 顶部导航 */}
      <header className="sticky top-0 z-20 bg-white border-b border-gray-100">
        <div className="max-w-6xl mx-auto flex items-center px-3 py-3">
          <Link
            href="/me"
            className="w-9 h-9 flex items-center justify-center text-gray-700 hover:text-red-500"
            aria-label="返回"
          >
            <ArrowLeft size={20} />
          </Link>
          <h1 className="flex-1 text-center text-base font-bold text-gray-900">
            我的订单
          </h1>
          <span className="w-9" />
        </div>

        {/* 状态 Tab（横向滚动，URL 驱动） */}
        <nav className="overflow-x-auto scrollbar-hide border-t border-gray-50">
          <div className="flex gap-1 px-3 py-2 min-w-max">
            {TABS.map((tab) => {
              const isActive = tab.key === activeKey;
              const count = counts[tab.key];
              const href = tab.key === 'all' ? '/me/orders' : `/me/orders?status=${tab.key}`;
              return (
                <Link
                  key={tab.key}
                  href={href}
                  scroll={false}
                  className={`relative px-3.5 py-1.5 rounded-full text-sm whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-red-500 text-white font-semibold shadow-sm'
                      : 'text-gray-600 hover:text-red-500'
                  }`}
                >
                  {tab.label}
                  {count > 0 && (
                    <span
                      className={`ml-1 text-[10px] font-bold ${
                        isActive ? 'text-white/90' : 'text-gray-400'
                      }`}
                    >
                      ({count})
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </nav>
      </header>

      {/* 列表 / 空状态 */}
      <div className="max-w-6xl mx-auto px-3 py-3">
        {orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
            <PackageOpen size={56} className="text-gray-300 mb-3" />
            <h3 className="text-base font-semibold text-gray-700">
              暂无{activeKey === 'all' ? '' : TABS.find((t) => t.key === activeKey)?.label}订单
            </h3>
            <p className="text-sm text-gray-400 mt-1">下个单试试看吧</p>
            <Link
              href="/"
              className="mt-4 px-5 py-2 bg-gradient-to-r from-red-500 to-orange-500 text-white text-sm font-semibold rounded-full shadow-md"
            >
              去逛逛
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => (
              <OrderCard key={order.id} order={order} />
            ))}
            <div className="text-center text-xs text-gray-400 py-4">
              — 共 {orders.length} 个订单 —
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
