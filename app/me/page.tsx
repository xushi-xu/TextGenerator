// app/me/page.tsx
// 个人中心 - 接入真实 NextAuth session
// ----------------------------------------------------
// 用 useSession() 取当前用户（middleware 保证已登录，data 必有值）
// ----------------------------------------------------

'use client';

import Link from 'next/link';
import { useSession } from 'next-auth/react';
import {
  ChevronRight,
  Package,
  Wallet,
  CreditCard,
  Truck,
  PackageCheck,
  RotateCcw,
  MessageCircle,
  Settings,
  HelpCircle,
  Heart,
  Eye,
  Tag,
  Crown,
  type LucideProps,
} from 'lucide-react';
import type { ComponentType } from 'react';
import useCartStore from '@/stores/useCartStore';
import LogoutButton from '@/components/auth/LogoutButton';

interface AssetStat {
  label: string;
  value: number | string;
  icon: ComponentType<LucideProps>;
}

interface OrderStatusItem {
  label: string;
  icon: ComponentType<LucideProps>;
  badge: number;
  status: 'pending' | 'paid' | 'shipped' | 'delivered' | 'refunding';
}

interface MenuItem {
  label: string;
  icon: ComponentType<LucideProps>;
  sub: string;
}

const ASSET_STATS: AssetStat[] = [
  { label: '优惠券', value: 12, icon: Tag },
  { label: '收藏', value: 38, icon: Heart },
  { label: '足迹', value: 156, icon: Eye },
  { label: '积分', value: '8.6k', icon: Crown },
];

const ORDER_STATUS: OrderStatusItem[] = [
  { label: '待支付', icon: Wallet, badge: 1, status: 'pending' },
  { label: '待发货', icon: CreditCard, badge: 2, status: 'paid' },
  { label: '待收货', icon: Truck, badge: 0, status: 'shipped' },
  { label: '已签收', icon: PackageCheck, badge: 3, status: 'delivered' },
  { label: '退款/售后', icon: RotateCcw, badge: 0, status: 'refunding' },
];

const MENU_LIST: MenuItem[] = [
  { label: '我的客服', icon: MessageCircle, sub: '7×24 在线' },
  { label: '账号设置', icon: Settings, sub: '隐私 · 通知' },
  { label: '帮助中心', icon: HelpCircle, sub: '常见问题' },
];

export default function MePage() {
  const { data: session } = useSession();
  const items = useCartStore((s) => s.items);
  const cartCount = items.reduce((s, i) => s + i.quantity, 0);

  // middleware 已经保证登录，但加个兜底防御
  const userName = session?.user?.name ?? '加载中...';
  const userAvatar = session?.user?.image ?? '👤';
  const vipLevel = session?.user?.vipLevel ?? 1;
  const isAdmin = session?.user?.role === 'admin';

  return (
    <main className="min-h-screen pb-20 bg-gray-100">
      <header className="relative bg-gradient-to-br from-rose-500 via-red-500 to-orange-500 text-white pt-6 pb-16 px-4 overflow-hidden">
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-yellow-300/30 rounded-full blur-3xl" />
        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-pink-300/30 rounded-full blur-3xl" />

        <div className="relative z-10 flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur border-2 border-white/40 flex items-center justify-center text-3xl">
            {userAvatar}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-lg font-bold">{userName}</span>
              <span className="bg-yellow-300 text-red-700 text-[10px] font-black px-1.5 py-0.5 rounded">
                VIP{vipLevel}
              </span>
            </div>
            <div className="text-xs text-white/80 mt-0.5">
              {session?.user?.email ?? '未登录'}
            </div>
          </div>
          <button className="bg-white/20 backdrop-blur border border-white/30 text-white text-xs px-3 py-1.5 rounded-full">
            编辑资料
          </button>
        </div>
      </header>

      <section className="relative z-10 -mt-10 mx-3 bg-white rounded-2xl shadow-md p-3 grid grid-cols-4">
        {ASSET_STATS.map(({ label, value, icon: Icon }) => (
          <button key={label} className="flex flex-col items-center gap-1 py-1 group">
            <div className="text-lg font-black text-gray-900 group-hover:text-red-500 transition-colors">
              {value}
            </div>
            <div className="text-[11px] text-gray-500 flex items-center gap-1">
              <Icon size={12} />
              {label}
            </div>
          </button>
        ))}
      </section>

      <div className="px-3 mt-3 space-y-3">
        {/* 管理员专属入口 - 仅 admin role 看得到 */}
        {isAdmin && (
          <Link
            href="/admin"
            className="block bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl p-4 text-white shadow-md hover:shadow-lg transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center text-xl">
                  🛡️
                </div>
                <div>
                  <div className="font-bold">进入管理后台</div>
                  <div className="text-xs text-white/80">订单 / 商品 / AI 文案管理</div>
                </div>
              </div>
              <ChevronRight size={18} className="text-white/70" />
            </div>
          </Link>
        )}

        <section className="bg-white rounded-2xl p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-base font-bold text-gray-900">我的订单</h3>
            <Link
              href="/me/orders"
              className="flex items-center text-xs text-gray-500 hover:text-red-500"
            >
              全部订单 <ChevronRight size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-5 gap-2">
            {ORDER_STATUS.map(({ label, icon: Icon, badge, status }) => (
              <Link
                key={label}
                href={`/me/orders?status=${status}`}
                className="flex flex-col items-center gap-1 py-2 group"
              >
                <div className="relative">
                  <Icon
                    size={24}
                    className="text-gray-700 group-hover:text-red-500 transition-colors"
                  />
                  {badge > 0 && (
                    <span className="absolute -top-1 -right-2 bg-red-500 text-white text-[9px] font-bold rounded-full min-w-[16px] h-4 flex items-center justify-center px-1">
                      {badge}
                    </span>
                  )}
                </div>
                <span className="text-[11px] text-gray-700">{label}</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="bg-white rounded-2xl p-4">
          <h3 className="text-base font-bold text-gray-900 mb-3">常用功能</h3>
          <div className="grid grid-cols-4 gap-2">
            <Link href="/cart" className="flex flex-col items-center gap-1 py-2 group">
              <div className="relative">
                <Package
                  size={24}
                  className="text-orange-500 group-hover:scale-110 transition-transform"
                />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-2 bg-red-500 text-white text-[9px] font-bold rounded-full min-w-[16px] h-4 flex items-center justify-center px-1">
                    {cartCount}
                  </span>
                )}
              </div>
              <span className="text-[11px] text-gray-700">购物车</span>
            </Link>
            <button className="flex flex-col items-center gap-1 py-2 group">
              <Heart size={24} className="text-rose-500 group-hover:scale-110 transition-transform" />
              <span className="text-[11px] text-gray-700">我的收藏</span>
            </button>
            <button className="flex flex-col items-center gap-1 py-2 group">
              <Eye size={24} className="text-blue-500 group-hover:scale-110 transition-transform" />
              <span className="text-[11px] text-gray-700">浏览历史</span>
            </button>
            <button className="flex flex-col items-center gap-1 py-2 group">
              <Tag size={24} className="text-purple-500 group-hover:scale-110 transition-transform" />
              <span className="text-[11px] text-gray-700">优惠券</span>
            </button>
          </div>
        </section>

        <section className="bg-white rounded-2xl divide-y divide-gray-100">
          {MENU_LIST.map(({ label, icon: Icon, sub }) => (
            <button
              key={label}
              className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-red-50 text-red-500 flex items-center justify-center">
                  <Icon size={18} />
                </div>
                <div className="text-left">
                  <div className="text-sm font-medium text-gray-900">{label}</div>
                  <div className="text-xs text-gray-400">{sub}</div>
                </div>
              </div>
              <ChevronRight size={18} className="text-gray-300" />
            </button>
          ))}
        </section>

        {/* 退出登录 */}
        <LogoutButton />

        <div className="text-center text-xs text-gray-400 py-4">
          v1.0.0 · 商场 H5 · Made with ❤️
        </div>
      </div>
    </main>
  );
}
