// app/login/page.tsx
// 登录页 - 大部分是 Server Component，登录表单是 Client Component

import { Suspense } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import LoginForm from '@/components/auth/LoginForm';

export const metadata = {
  title: '登录 - 商场 H5',
};

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-white flex flex-col">
      {/* 顶部装饰背景 */}
      <div className="absolute inset-x-0 top-0 h-72 bg-gradient-to-br from-red-500 via-rose-500 to-orange-400 overflow-hidden">
        {/* 装饰圆圈 */}
        <div className="absolute -top-10 -right-10 w-48 h-48 rounded-full bg-white/10" />
        <div className="absolute top-16 -right-6 w-28 h-28 rounded-full bg-white/10" />
        <div className="absolute -top-6 left-1/3 w-36 h-36 rounded-full bg-white/5" />
        <div className="absolute top-32 -left-8 w-40 h-40 rounded-full bg-white/10" />
      </div>

      {/* 返回按钮 */}
      <header className="relative z-10 px-4 pt-safe pt-3">
        <Link
          href="/"
          className="inline-flex w-9 h-9 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm text-white transition-all active:scale-95"
          aria-label="返回首页"
        >
          <ArrowLeft size={18} />
        </Link>
      </header>

      {/* Hero 区域 */}
      <div className="relative z-10 px-6 pt-4 pb-10 text-center">
        <div className="text-6xl mb-3 drop-shadow-sm">🛍️</div>
        <h1 className="text-3xl font-black text-white tracking-tight">
          欢迎回来
        </h1>
        <p className="text-sm text-white/75 mt-1.5">
          登录以继续您的购物之旅
        </p>
      </div>

      {/* 表单卡片 */}
      <div className="relative z-10 flex-1 bg-white rounded-t-3xl shadow-2xl px-6 pt-8 pb-10">
        {/* useSearchParams 在 Suspense 内才能用 */}
        <Suspense fallback={null}>
          <LoginForm />
        </Suspense>

        <p className="mt-8 text-center text-xs text-gray-400 leading-relaxed">
          登录即表示同意
          <span className="text-gray-500 underline underline-offset-2 mx-0.5">《用户协议》</span>
          和
          <span className="text-gray-500 underline underline-offset-2 mx-0.5">《隐私政策》</span>
        </p>
      </div>
    </main>
  );
}
