// components/auth/LoginForm.tsx
// 登录表单 - Client Component（要 useTransition + useState）
// ----------------------------------------------------
// 用 next-auth/react 的 signIn() 触发登录
// signIn('credentials', { email, password, redirect: false }) 返回结果对象
// ----------------------------------------------------

'use client';

import { useState, useTransition } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { getSession, signIn } from 'next-auth/react';
import { Loader2, Lock, Mail, Eye, EyeOff, AlertCircle, ChevronRight } from 'lucide-react';

const LoginForm = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl');

  const [email, setEmail] = useState('marvel@example.com');
  const [password, setPassword] = useState('123456');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError('邮箱或密码错误，请重新输入');
        return;
      }

      // 登录成功：先看 URL 上有 callbackUrl 就回到那里
      // 没有则根据角色决定默认落地页：admin → /admin，普通用户 → /me
      let target = callbackUrl;
      if (!target) {
        const session = await getSession();
        target = session?.user?.role === 'admin' ? '/admin' : '/me';
      }
      router.push(target);
      router.refresh();
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* 标题 */}
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-800">账号登录</h2>
        <p className="text-sm text-gray-400 mt-0.5">请输入您的邮箱和密码</p>
      </div>

      {/* 邮箱 */}
      <div className="space-y-1.5">
        <label className="text-sm font-medium text-gray-600">邮箱地址</label>
        <div className="relative group">
          <Mail
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-red-400 transition-colors"
          />
          <input
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setError(null);
            }}
            required
            placeholder="your@email.com"
            className="w-full pl-10 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl text-sm text-gray-800 placeholder-gray-400 focus:bg-white focus:border-red-400 focus:ring-4 focus:ring-red-50 outline-none transition-all"
          />
        </div>
      </div>

      {/* 密码 */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium text-gray-600">密码</label>
          <button
            type="button"
            className="text-xs text-red-400 hover:text-red-500 transition-colors"
          >
            忘记密码？
          </button>
        </div>
        <div className="relative group">
          <Lock
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-red-400 transition-colors"
          />
          <input
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setError(null);
            }}
            required
            minLength={6}
            placeholder="至少 6 位"
            className="w-full pl-10 pr-11 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl text-sm text-gray-800 placeholder-gray-400 focus:bg-white focus:border-red-400 focus:ring-4 focus:ring-red-50 outline-none transition-all"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors p-0.5"
            aria-label={showPassword ? '隐藏密码' : '显示密码'}
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
      </div>

      {/* 错误提示 */}
      {error && (
        <div className="flex items-center gap-2 bg-red-50 border border-red-100 text-red-500 text-sm rounded-2xl px-4 py-3 animate-fade-in">
          <AlertCircle size={15} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* 提交按钮 */}
      <button
        type="submit"
        disabled={isPending}
        className="w-full py-4 bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 active:scale-[0.98] text-white font-bold text-base rounded-2xl shadow-lg shadow-red-200 disabled:opacity-60 disabled:cursor-wait transition-all duration-200 flex items-center justify-center gap-2 mt-2"
      >
        {isPending ? (
          <>
            <Loader2 className="animate-spin" size={18} />
            <span>登录中...</span>
          </>
        ) : (
          <>
            <span>立即登录</span>
            <ChevronRight size={18} />
          </>
        )}
      </button>

      {/* 分割线 */}
      <div className="flex items-center gap-3 py-1">
        <div className="flex-1 h-px bg-gray-100" />
        <span className="text-xs text-gray-400">演示账号</span>
        <div className="flex-1 h-px bg-gray-100" />
      </div>

      {/* 演示账号 */}
      <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 space-y-2.5">
        <div className="flex items-center gap-1.5 text-amber-600 font-semibold text-xs">
          <span>📌</span>
          <span>可直接点击填入账号</span>
        </div>
        {[
          { label: '管理员', email: 'marvel@example.com', pwd: '123456' },
          { label: '普通用户', email: 'demo@example.com', pwd: 'demo123' },
        ].map((acc) => (
          <button
            key={acc.email}
            type="button"
            onClick={() => {
              setEmail(acc.email);
              setPassword(acc.pwd);
              setError(null);
            }}
            className="w-full flex items-center justify-between bg-white rounded-xl px-3 py-2.5 text-xs border border-amber-100 hover:border-amber-300 hover:bg-amber-50/50 active:scale-[0.98] transition-all"
          >
            <span className="font-medium text-gray-700">{acc.label}</span>
            <span className="text-gray-400 font-mono">{acc.email}</span>
          </button>
        ))}
      </div>
    </form>
  );
};

export default LoginForm;
