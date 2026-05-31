// components/auth/SessionProvider.tsx
// 客户端 SessionProvider - 让 useSession() hook 能工作
// ----------------------------------------------------
// 服务端组件：直接 await auth() 取 session，不需要 Provider
// 客户端组件：用 useSession() hook，必须有 Provider 包裹
// ----------------------------------------------------

'use client';

import { SessionProvider as NextAuthSessionProvider } from 'next-auth/react';
import type { ReactNode } from 'react';

export function SessionProvider({ children }: { children: ReactNode }) {
  return <NextAuthSessionProvider>{children}</NextAuthSessionProvider>;
}
