// app/api/auth/[...nextauth]/route.ts
// NextAuth 的 HTTP 端点
// ----------------------------------------------------
// 关键：v5 的 GET/POST 在 handlers 对象里，必须先解构
// 不能直接 export { GET, POST } from '@/auth' —— 那样导出的是 undefined
// 会导致 signOut 等请求返回空响应，前端 JSON.parse 报错
// ----------------------------------------------------

import { handlers } from '@/auth';

export const { GET, POST } = handlers;
