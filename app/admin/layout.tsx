// app/admin/layout.tsx
// 管理后台共享布局 - 侧边栏 + 主内容区
// ----------------------------------------------------
// Next.js 14 嵌套 layout：
//   app/layout.tsx       → 全站根布局
//   app/admin/layout.tsx → 仅 /admin/* 路径继承
// ----------------------------------------------------

import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';
import { auth } from '@/auth';
import Sidebar from '@/components/admin/Sidebar';

export const metadata = {
  title: '管理后台 - 商场 H5',
};

export default async function AdminLayout({ children }: { children: ReactNode }) {
  // middleware 已校验，这里再加一道防线
  const session = await auth();
  if (!session?.user || session.user.role !== 'admin') {
    redirect('/');
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar user={session.user} />
      <main className="flex-1 min-w-0">{children}</main>
    </div>
  );
}
