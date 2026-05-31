// app/debug/session/page.tsx
// 临时调试页面 - 查看当前用户 session 的完整结构
// ----------------------------------------------------
// 用于排查 role / vipLevel 等自定义字段是否正确进入 JWT
// 上线前删掉这个文件
// ----------------------------------------------------

import Link from 'next/link';
import { auth } from '@/auth';

export default async function DebugSessionPage() {
  const session = await auth();

  return (
    <main className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-2xl mx-auto">
        <Link href="/" className="text-sm text-blue-500 hover:underline">
          ← 返回首页
        </Link>

        <h1 className="text-2xl font-bold mt-4 mb-6">Session Debug</h1>

        {!session ? (
          <div className="bg-orange-50 border border-orange-200 text-orange-700 rounded-lg p-4">
            ⚠️ 当前未登录
            <div className="mt-2">
              <Link href="/login" className="text-blue-500 underline">
                去登录
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="bg-white rounded-lg p-4 mb-4 border border-gray-200">
              <h2 className="font-bold mb-2 text-sm text-gray-500">关键字段</h2>
              <dl className="grid grid-cols-2 gap-2 text-sm">
                <dt className="text-gray-500">用户 ID</dt>
                <dd className="font-mono">{session.user?.id}</dd>
                <dt className="text-gray-500">邮箱</dt>
                <dd>{session.user?.email}</dd>
                <dt className="text-gray-500">姓名</dt>
                <dd>{session.user?.name}</dd>
                <dt className="text-gray-500">VIP 等级</dt>
                <dd>{session.user?.vipLevel}</dd>
                <dt className="text-gray-500">
                  <strong>角色 (role)</strong>
                </dt>
                <dd>
                  <strong
                    className={
                      session.user?.role === 'admin'
                        ? 'text-green-600'
                        : 'text-orange-500'
                    }
                  >
                    {session.user?.role ?? '⚠️ 未定义（旧 cookie）'}
                  </strong>
                </dd>
              </dl>
            </div>

            <div className="bg-white rounded-lg p-4 mb-4 border border-gray-200">
              <h2 className="font-bold mb-2 text-sm text-gray-500">完整 session JSON</h2>
              <pre className="bg-gray-50 p-3 rounded text-xs overflow-auto">
                {JSON.stringify(session, null, 2)}
              </pre>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm">
              <strong>诊断指南：</strong>
              <ul className="mt-2 list-disc list-inside space-y-1">
                <li>
                  如果 <code>role</code> 显示 <strong>"admin"</strong>，可以访问{' '}
                  <Link href="/admin" className="text-blue-500 underline">
                    /admin
                  </Link>
                </li>
                <li>
                  如果 <code>role</code> 显示 <strong>"user"</strong>，说明用的是普通账号
                </li>
                <li>
                  如果 <code>role</code> 显示 <strong>"未定义"</strong>，说明是旧 JWT
                  cookie，需要清除浏览器 cookie 重新登录
                </li>
              </ul>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
