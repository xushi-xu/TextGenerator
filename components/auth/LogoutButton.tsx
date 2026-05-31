// components/auth/LogoutButton.tsx
// 退出登录按钮

'use client';

import { signOut } from 'next-auth/react';
import { useTransition } from 'react';
import { LogOut } from 'lucide-react';

const LogoutButton = () => {
  const [isPending, startTransition] = useTransition();

  const handleLogout = () => {
    if (!confirm('确定退出登录？')) return;
    startTransition(async () => {
      await signOut({ callbackUrl: '/' });
    });
  };

  return (
    <button
      onClick={handleLogout}
      disabled={isPending}
      className="w-full flex items-center justify-center gap-2 py-3 bg-white border border-red-200 text-red-500 rounded-2xl font-medium hover:bg-red-50 transition-colors disabled:opacity-50"
    >
      <LogOut size={16} />
      {isPending ? '退出中...' : '退出登录'}
    </button>
  );
};

export default LogoutButton;
