// auth.ts
// NextAuth v5 主配置
// ----------------------------------------------------
// 导出 4 个核心 API：
//   - handlers: 给 app/api/auth/[...nextauth]/route.ts 用的 GET/POST
//   - auth():  在 Server Component / Server Action / Middleware 中取 session
//   - signIn/signOut: 编程式登录登出（也可在 LoginForm 中用）
// ----------------------------------------------------

import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import { verifyCredentials } from '@/lib/users';

export const { handlers, auth, signIn, signOut } = NextAuth({
  // === 信任 host（开发/Vercel 必备）===
  trustHost: true,

  // === 密钥（v5 自动读 AUTH_SECRET 或 NEXTAUTH_SECRET）===
  // 显式兜底：万一 env 没读到也不会崩
  secret: process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET || 'dev-secret-change-me-in-prod',

  // === 提供商：邮箱+密码 ===
  providers: [
    Credentials({
      credentials: {
        email: { label: '邮箱', type: 'email' },
        password: { label: '密码', type: 'password' },
      },
      authorize: async (credentials) => {
        if (!credentials?.email || !credentials?.password) return null;

        const user = await verifyCredentials(
          credentials.email as string,
          credentials.password as string
        );
        if (!user) return null;

        // 返回的对象会进 JWT
        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.avatar,
          // 自定义字段（要在 types/next-auth.d.ts 声明）
          vipLevel: user.vipLevel,
          role: user.role,
        };
      },
    }),
  ],

  // === Session 策略：JWT（无数据库依赖） ===
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 天
  },

  // === 自定义页面 ===
  pages: {
    signIn: '/login',
  },

  // === 回调：把自定义字段塞进 JWT/Session ===
  callbacks: {
    jwt: async ({ token, user }) => {
      // 登录瞬间 user 有值，把字段拷进 token
      if (user) {
        type ExtUser = typeof user & { vipLevel: number; role: 'user' | 'admin' };
        const u = user as ExtUser;
        token.id = u.id as string;
        token.vipLevel = u.vipLevel;
        token.role = u.role;
      }
      return token;
    },
    session: async ({ session, token }) => {
      // 把 token 字段同步到 session.user 上
      if (session.user) {
        session.user.id = token.id as string;
        session.user.vipLevel = token.vipLevel as number;
        session.user.role = token.role as 'user' | 'admin';
      }
      return session;
    },
  },

  // 真实项目用 .env 里的 NEXTAUTH_SECRET（openssl rand -base64 32 生成）
  // Vercel 部署时会自动生成
});
