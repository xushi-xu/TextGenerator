// types/next-auth.d.ts
// NextAuth 类型扩展 - 把自定义字段告诉 TypeScript
// ----------------------------------------------------
// 没有这个文件，session.user.vipLevel 会被 TS 报错"不存在"
// declare module 是 TS 的「模块扩展」语法
// ----------------------------------------------------

import 'next-auth';
import 'next-auth/jwt';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      vipLevel: number;
      role: 'user' | 'admin';
    };
  }

  interface User {
    id?: string;
    vipLevel?: number;
    role?: 'user' | 'admin';
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id?: string;
    vipLevel?: number;
    role?: 'user' | 'admin';
  }
}
