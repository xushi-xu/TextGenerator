// lib/kv.ts
// KV 存储抽象层 - 真实 Vercel KV / 内存 fallback 自动切换
// ----------------------------------------------------
// 设计理念（六边形架构 / Ports & Adapters）：
//   - 业务代码（lib/orders.ts）只依赖 KVStore 接口，不知道底层是 Map 还是 Redis
//   - 这样测试 / 切换实现 / 多环境部署都是无感的
//
// 自动切换规则：
//   - 有 KV_REST_API_URL 环境变量 → 用 Vercel KV（真持久化）
//   - 没有 → 内存 Map fallback（本地开发零配置）
//
// 部署到 Vercel：
//   1. npm install @vercel/kv
//   2. Vercel Dashboard → Storage → Create KV Database
//   3. 关联到项目 → 4 个环境变量自动注入 → 重新部署
//   4. 代码自动走 Vercel KV 路径，业务无感
// ----------------------------------------------------

// === KV 接口（Port） ===
// 业务代码只依赖这个接口
export interface KVStore {
  get<T>(key: string): Promise<T | null>;
  set(key: string, value: unknown, opts?: { ex?: number }): Promise<void>;
  del(key: string): Promise<void>;
  // Sorted Set：score 排序的成员集合
  zadd(key: string, score: number, member: string): Promise<void>;
  zrange(
    key: string,
    start: number,
    stop: number,
    opts?: { rev?: boolean }
  ): Promise<string[]>;
  zrem(key: string, member: string): Promise<void>;
}

// === Adapter 1：内存实现（开发 / 测试用）===
class InMemoryStore implements KVStore {
  private data = new Map<string, unknown>();
  private expires = new Map<string, number>(); // key -> 过期时间戳
  private zsets = new Map<string, Map<string, number>>(); // key -> (member -> score)

  private checkExpire(key: string): void {
    const ttl = this.expires.get(key);
    if (ttl && Date.now() > ttl) {
      this.data.delete(key);
      this.expires.delete(key);
    }
  }

  async get<T>(key: string): Promise<T | null> {
    this.checkExpire(key);
    return (this.data.get(key) as T) ?? null;
  }

  async set(key: string, value: unknown, opts?: { ex?: number }): Promise<void> {
    this.data.set(key, value);
    if (opts?.ex) {
      this.expires.set(key, Date.now() + opts.ex * 1000);
    }
  }

  async del(key: string): Promise<void> {
    this.data.delete(key);
    this.expires.delete(key);
    this.zsets.delete(key);
  }

  async zadd(key: string, score: number, member: string): Promise<void> {
    let zset = this.zsets.get(key);
    if (!zset) {
      zset = new Map();
      this.zsets.set(key, zset);
    }
    zset.set(member, score);
  }

  async zrange(
    key: string,
    start: number,
    stop: number,
    opts?: { rev?: boolean }
  ): Promise<string[]> {
    const zset = this.zsets.get(key);
    if (!zset) return [];

    // 按 score 排序成数组
    const sorted = Array.from(zset.entries()).sort((a, b) =>
      opts?.rev ? b[1] - a[1] : a[1] - b[1]
    );
    const end = stop === -1 ? sorted.length : stop + 1;
    return sorted.slice(start, end).map(([member]) => member);
  }

  async zrem(key: string, member: string): Promise<void> {
    this.zsets.get(key)?.delete(member);
  }
}

// === Adapter 2：Vercel KV 实现（生产环境用）===
// 用 await import 延迟加载，避免没安装时报错
async function createVercelKVStore(): Promise<KVStore> {
  // @ts-expect-error - 用户可能没装 @vercel/kv，运行时再 import
  const { kv } = await import('@vercel/kv');

  return {
    get: <T,>(key: string) => kv.get<T>(key) as Promise<T | null>,
    set: (key, value, opts) =>
      kv.set(key, value, opts ? { ex: opts.ex } : undefined).then(() => {}),
    del: (key) => kv.del(key).then(() => {}),
    zadd: (key, score, member) => kv.zadd(key, { score, member }).then(() => {}),
    zrange: (key, start, stop, opts) =>
      kv.zrange(key, start, stop, opts) as Promise<string[]>,
    zrem: (key, member) => kv.zrem(key, member).then(() => {}),
  };
}

// === 单例 + 自动选择 ===
// 注意：用 Promise 缓存初始化，避免重复加载
//
// 内存实现挂在 globalThis 上：Next.js dev 模式下不同 bundle（Server Action /
// 页面 RSC / Route Handler）会各自实例化模块，普通的模块级单例无法跨 bundle 共享，
// 导致「下单后读不到订单」。挂到 globalThis 后整个进程共用同一个 Map。
const globalForKV = globalThis as typeof globalThis & {
  _kvPromise?: Promise<KVStore>;
};

export function getKV(): Promise<KVStore> {
  if (!globalForKV._kvPromise) {
    if (process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN) {
      console.log('[kv] 使用 Vercel KV');
      globalForKV._kvPromise = createVercelKVStore();
    } else {
      console.log('[kv] 使用内存 fallback（数据重启后丢失）');
      globalForKV._kvPromise = Promise.resolve(new InMemoryStore());
    }
  }
  return globalForKV._kvPromise;
}
