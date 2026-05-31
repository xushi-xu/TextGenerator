// middleware.ts
// 路由级权限保护
// ----------------------------------------------------
// 两道关卡：
//   1. 未登录 → 跳 /login
//   2. 已登录但非 admin 访问 /admin/* → 跳 /（403 友好处理）
// ----------------------------------------------------

import { auth } from '@/auth';
import { NextResponse } from 'next/server';

export default auth((req) => {
  const isLoggedIn = !!req.auth;
  const role = req.auth?.user?.role;
  const { pathname } = req.nextUrl;

  // 已登录用户访问 /login → 跳到首页
  if (isLoggedIn && pathname === '/login') {
    return NextResponse.redirect(new URL('/', req.url));
  }

  // 未登录访问受保护路径
  if (!isLoggedIn && needsAuth(pathname)) {
    const url = new URL('/login', req.url);
    url.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(url);
  }

  // 已登录但非管理员访问 /admin/* → 403
  if (isLoggedIn && pathname.startsWith('/admin') && role !== 'admin') {
    return NextResponse.redirect(new URL('/?error=forbidden', req.url));
  }
});

function needsAuth(pathname: string): boolean {
  return (
    pathname.startsWith('/me') ||
    pathname.startsWith('/checkout') ||
    pathname.startsWith('/order') ||
    pathname.startsWith('/payment') ||
    pathname.startsWith('/admin')
  );
}

export const config = {
  matcher: [
    '/me/:path*',
    '/checkout/:path*',
    '/order/:path*',
    '/payment/:path*',
    '/admin/:path*',
    '/login',
  ],
};
