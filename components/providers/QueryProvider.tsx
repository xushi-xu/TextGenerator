// components/providers/QueryProvider.tsx
// React Query 全局 Provider
// ----------------------------------------------------
// 关键架构点：
// 1. 用 useState lazy initializer 创建 QueryClient
//    → 保证整个组件生命周期内 client 实例稳定
//    → 避免每次渲染都新建 client（导致缓存丢失）
// 2. defaultOptions 是「全局默认配置」
//    → staleTime: 数据多久算"陈旧"（陈旧才会重新请求）
//    → refetchOnWindowFocus: 切回标签页是否自动重拉（电商场景关掉不烦人）
// 3. Devtools 只在开发环境注入，生产打包时被 tree-shake 掉
// ----------------------------------------------------

'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { useState, type ReactNode } from 'react';

export function QueryProvider({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000, // 数据 1 分钟内不重拉
            gcTime: 5 * 60 * 1000, // 5 分钟后从缓存清掉
            refetchOnWindowFocus: false, // 不在切回标签页时重拉
            retry: 1, // 失败只重试 1 次
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {/* 仅开发环境显示 DevTools，生产构建时自动去除 */}
      {process.env.NODE_ENV === 'development' && (
        <ReactQueryDevtools initialIsOpen={false} buttonPosition="bottom-left" />
      )}
    </QueryClientProvider>
  );
}
