// components/order/OrderCard.tsx
// 订单列表卡片 - 纯 Server Component（无 'use client'）
// ----------------------------------------------------
// 没有交互逻辑的卡片不必下发 JS 到浏览器
// 所有"操作按钮"用 <Link> 跳转，依然零客户端代码
// ----------------------------------------------------

import Image from 'next/image';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import type { Order, OrderStatus } from '@/types';

interface OrderCardProps {
  order: Order;
}

const STATUS_CONFIG: Record<
  OrderStatus,
  { label: string; color: string; bg: string }
> = {
  pending: { label: '待支付', color: 'text-orange-500', bg: 'bg-orange-50' },
  paid: { label: '待发货', color: 'text-blue-500', bg: 'bg-blue-50' },
  shipped: { label: '待收货', color: 'text-violet-500', bg: 'bg-violet-50' },
  delivered: { label: '已签收', color: 'text-green-500', bg: 'bg-green-50' },
  settled: { label: '已打款', color: 'text-teal-600', bg: 'bg-teal-50' },
  refunding: { label: '售后中', color: 'text-amber-600', bg: 'bg-amber-50' },
  refunded: { label: '已退款', color: 'text-rose-500', bg: 'bg-rose-50' },
  cancelled: { label: '已取消', color: 'text-gray-500', bg: 'bg-gray-100' },
};

const OrderCard = ({ order }: OrderCardProps) => {
  const { label, color, bg } = STATUS_CONFIG[order.status];
  const totalCount = order.items.reduce((sum, i) => sum + i.quantity, 0);
  const formattedDate = new Date(order.createdAt).toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <Link
      href={`/order/${order.id}`}
      className="block bg-white rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow"
    >
      {/* 顶部：订单号 + 状态 */}
      <div className="flex items-center justify-between mb-3">
        <div className="text-xs text-gray-500 font-mono truncate">
          订单号 {order.id}
        </div>
        <div className={`text-xs font-semibold px-2 py-0.5 rounded ${color} ${bg}`}>
          {label}
        </div>
      </div>

      {/* 中部：商品横滑预览 */}
      <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
        {order.items.map((item) => (
          <div
            key={item.productId}
            className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-lg overflow-hidden bg-gray-50 shrink-0"
          >
            <Image src={item.image} alt={item.name} fill sizes="64px" className="object-cover" />
            {item.quantity > 1 && (
              <div className="absolute bottom-0 right-0 bg-black/60 text-white text-[10px] font-bold px-1 rounded-tl">
                ×{item.quantity}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* 底部：件数 + 时间 + 总价 + → */}
      <div className="flex items-end justify-between mt-3 pt-3 border-t border-gray-100">
        <div>
          <div className="text-xs text-gray-400">{formattedDate}</div>
          <div className="text-xs text-gray-600 mt-0.5">共 {totalCount} 件商品</div>
        </div>
        <div className="flex items-center gap-1">
          <div className="text-right">
            <div className="text-xs text-gray-500">合计</div>
            <div className="text-red-500 font-black text-lg leading-tight">
              ¥{order.totalPrice.toFixed(2)}
            </div>
          </div>
          <ChevronRight size={18} className="text-gray-300 ml-1" />
        </div>
      </div>
    </Link>
  );
};

export default OrderCard;
