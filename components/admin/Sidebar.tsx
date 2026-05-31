// components/admin/Sidebar.tsx
// 管理后台左侧导航
// ----------------------------------------------------

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import {
  BarChart3,
  Box,
  LogOut,
  Package,
  Settings,
  Sparkles,
  Users,
  type LucideProps,
} from 'lucide-react';
import type { ComponentType } from 'react';

interface NavItem {
  href: string;
  label: string;
  icon: ComponentType<LucideProps>;
}

const NAV: NavItem[] = [
  { href: '/admin', label: '数据概览', icon: BarChart3 },
  { href: '/admin/orders', label: '订单管理', icon: Package },
  { href: '/admin/products', label: '商品管理', icon: Box },
  { href: '/admin/ai-copywriter', label: 'AI 文案', icon: Sparkles },
  { href: '/admin/users', label: '用户管理', icon: Users },
  { href: '/admin/settings', label: '系统设置', icon: Settings },
];

interface SidebarProps {
  user: { name?: string | null; email?: string | null; image?: string | null };
}

const Sidebar = ({ user }: SidebarProps) => {
  const pathname = usePathname();

  return (
    <aside className="w-56 shrink-0 bg-slate-900 text-slate-100 flex flex-col min-h-screen">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-slate-800">
        <Link href="/admin" className="flex items-center gap-2">
          <span className="text-xl">🛡️</span>
          <div>
            <div className="text-sm font-bold">商场管理后台</div>
            <div className="text-[10px] text-slate-400">v1.0 Admin</div>
          </div>
        </Link>
      </div>

      {/* 导航 */}
      <nav className="flex-1 p-3 space-y-1">
        {NAV.map(({ href, label, icon: Icon }) => {
          const isActive =
            href === '/admin' ? pathname === '/admin' : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                isActive
                  ? 'bg-indigo-600 text-white font-semibold'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon size={16} />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* 用户信息 + 登出 */}
      <div className="p-3 border-t border-slate-800">
        <div className="flex items-center gap-2 px-2 py-2 mb-1">
          <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-sm">
            {user.image ?? '🛡️'}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium truncate">{user.name}</div>
            <div className="text-[10px] text-slate-400 truncate">{user.email}</div>
          </div>
        </div>
        <button
          onClick={() => signOut({ callbackUrl: '/' })}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
        >
          <LogOut size={16} />
          退出登录
        </button>
        <Link
          href="/"
          className="block text-center text-[11px] text-slate-500 hover:text-slate-300 mt-2"
        >
          ← 返回前台
        </Link>
      </div>
    </aside>
  );
};

export default Sidebar;
