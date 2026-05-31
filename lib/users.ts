// lib/users.ts
// 用户「数据库」 - 内存模拟（生产用 Postgres + bcrypt）
// ----------------------------------------------------
// ⚠️ 真实项目必须：
// 1. 密码用 bcrypt / argon2 哈希存储（绝不存明文）
// 2. 加防暴力破解（rate limit）
// 3. 邮箱验证、找回密码
// 4. 用 Vercel Postgres / Supabase 等持久化
// ----------------------------------------------------

export type UserRole = 'user' | 'admin';

export interface AppUser {
  id: string;
  email: string;
  password: string; // 演示明文，真实项目存 bcrypt 哈希
  name: string;
  avatar: string;
  vipLevel: number;
  role: UserRole;
}

const USERS: AppUser[] = [
  {
    id: 'u-001',
    email: 'marvel@example.com',
    password: '123456',
    name: 'Marvel',
    avatar: '👤',
    vipLevel: 6,
    role: 'user',
  },
  {
    id: 'u-002',
    email: 'demo@example.com',
    password: 'demo123',
    name: '演示用户',
    avatar: '🐱',
    vipLevel: 3,
    role: 'user',
  },
  {
    id: 'u-admin',
    email: 'admin@example.com',
    password: 'admin123',
    name: '后台管理员',
    avatar: '🛡️',
    vipLevel: 99,
    role: 'admin',
  },
];

/** 取所有用户（仅 admin 用） */
export async function getAllUsers(): Promise<Omit<AppUser, 'password'>[]> {
  return USERS.map(({ password: _, ...safe }) => safe);
}

/** 邮箱+密码登录验证 */
export async function verifyCredentials(
  email: string,
  password: string
): Promise<Omit<AppUser, 'password'> | null> {
  const user = USERS.find((u) => u.email === email && u.password === password);
  if (!user) return null;
  // 注意：返回时不包含密码字段
  const { password: _, ...safe } = user;
  return safe;
}

/** 通过 ID 取用户（用于 session 重建） */
export async function getUserById(id: string): Promise<Omit<AppUser, 'password'> | null> {
  const user = USERS.find((u) => u.id === id);
  if (!user) return null;
  const { password: _, ...safe } = user;
  return safe;
}
