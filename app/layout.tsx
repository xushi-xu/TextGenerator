// app/layout.tsx
// 根布局 - 增加 QueryProvider 包裹
// ----------------------------------------------------
// Provider 嵌套顺序：
// QueryProvider（数据缓存层）
//   └─ FlyToCartProvider（动画层）
//        └─ children + TabBar
// ----------------------------------------------------

import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import { SessionProvider } from '@/components/auth/SessionProvider';
import { QueryProvider } from '@/components/providers/QueryProvider';
import { FlyToCartProvider } from '@/components/animation/FlyToCartProvider';
import TabBar from '@/components/layout/TabBar';

export const metadata: Metadata = {
  title: '商场 H5',
  description: '基于 Next.js + Tailwind + Zustand 的商场示例',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>
        <SessionProvider>
          <QueryProvider>
            <FlyToCartProvider>
              {children}
              <TabBar />
            </FlyToCartProvider>
          </QueryProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
