// lib/orders.ts
// 订单数据访问层 - 用 KV 抽象层
// ----------------------------------------------------
// 关键升级：从 Map 切到 KV
//   - 本地：内存 fallback，行为不变
//   - 生产：Vercel KV，订单真正持久化
//
// Redis 数据建模（电商标准模式）：
//   order:{id}                  → 订单 JSON（Hash Set 也行，这里用 JSON）
//   orders:by-user:{userId}     → Sorted Set，score=createdAt timestamp
// ----------------------------------------------------

import { getKV } from './kv';
import type {
  CreateOrderInput,
  Order,
  OrderSettlement,
  OrderStatus,
} from '@/types';

/** 平台手续费率（结算打款时从货款中扣除） */
export const PLATFORM_FEE_RATE = 0.06;

// Key 工具函数 - 集中管理 key 命名规则
const KEYS = {
  order: (id: string) => `order:${id}`,
  ordersByUser: (userId: string) => `orders:by-user:${userId}`,
  ordersAll: () => 'orders:all', // 全局索引（仅 admin 用）
};

function generateOrderId(): string {
  return `ORD${Date.now().toString(36).toUpperCase()}${Math.random()
    .toString(36)
    .slice(2, 6)
    .toUpperCase()}`;
}

export async function saveOrder(
  input: CreateOrderInput,
  userId: string
): Promise<Order> {
  const totalPrice = input.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const order: Order = {
    id: generateOrderId(),
    userId,
    items: input.items,
    totalPrice,
    shippingAddress: input.shippingAddress,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };

  const kv = await getKV();
  const score = Date.now();
  // 同时写三个 key：详情 + 用户索引 + 全局索引
  await Promise.all([
    kv.set(KEYS.order(order.id), order),
    kv.zadd(KEYS.ordersByUser(userId), score, order.id),
    kv.zadd(KEYS.ordersAll(), score, order.id),
  ]);

  return order;
}

// ============================================================
// 管理后台专用函数 - 跨用户访问，调用方必须自己做 admin 权限校验
// ============================================================

interface GetAllOrdersAdminOptions {
  status?: OrderStatus;
  limit?: number;
}

/** 取所有订单（不按用户过滤）- 仅 admin 调用 */
export async function getAllOrdersForAdmin({
  status,
  limit = 100,
}: GetAllOrdersAdminOptions = {}): Promise<Order[]> {
  const kv = await getKV();
  const orderIds = await kv.zrange(KEYS.ordersAll(), 0, limit - 1, { rev: true });
  if (orderIds.length === 0) return [];

  const orders = await Promise.all(orderIds.map((id) => kv.get<Order>(KEYS.order(id))));
  let list = orders.filter((o): o is Order => o !== null);

  if (status) list = list.filter((o) => o.status === status);
  return list;
}

/** 取单个订单（不做用户校验）- 仅 admin 调用 */
export async function getOrderForAdmin(id: string): Promise<Order | null> {
  const kv = await getKV();
  return kv.get<Order>(KEYS.order(id));
}

/**
 * 取单个订单 - 必须传 userId 做权限校验
 */
export async function getOrder(id: string, userId: string): Promise<Order | null> {
  const kv = await getKV();
  const order = await kv.get<Order>(KEYS.order(id));
  if (!order) return null;
  if (order.userId !== userId) return null; // 越权检查
  return order;
}

interface GetAllOrdersOptions {
  status?: OrderStatus;
  userId: string;
}

export async function getAllOrders({
  status,
  userId,
}: GetAllOrdersOptions): Promise<Order[]> {
  const kv = await getKV();

  // 1. 从 sorted set 取该用户所有订单 ID（倒序，最新在前）
  const orderIds = await kv.zrange(KEYS.ordersByUser(userId), 0, -1, { rev: true });
  if (orderIds.length === 0) return [];

  // 2. 批量取订单详情
  const orders = await Promise.all(
    orderIds.map((id) => kv.get<Order>(KEYS.order(id)))
  );

  // 3. 过滤掉 null（可能某些已被删除）
  let list = orders.filter((o): o is Order => o !== null);

  if (status) {
    list = list.filter((o) => o.status === status);
  }

  return list;
}

export async function getOrderCountByStatus(
  userId: string
): Promise<Record<OrderStatus | 'all', number>> {
  const orders = await getAllOrders({ userId });
  const count = (s: OrderStatus) => orders.filter((o) => o.status === s).length;
  return {
    all: orders.length,
    pending: count('pending'),
    paid: count('paid'),
    shipped: count('shipped'),
    delivered: count('delivered'),
    settled: count('settled'),
    refunding: count('refunding'),
    refunded: count('refunded'),
    cancelled: count('cancelled'),
  };
}

// ============================================================
// 状态机
// ============================================================

const TRANSITIONS: Readonly<Record<OrderStatus, ReadonlyArray<OrderStatus>>> = {
  pending: ['paid', 'cancelled'],
  // 已付款：可发货、可取消、也可发起售后
  paid: ['shipped', 'cancelled', 'refunding'],
  // 已发货：可签收、也可发起售后
  shipped: ['delivered', 'refunding'],
  // 已签收：进入售后期 —— 可结算打款，也可发起售后
  delivered: ['settled', 'refunding'],
  // 售后中：商家同意 → refunded；商家驳回 → 回滚到申请前的状态
  refunding: ['refunded', 'paid', 'shipped', 'delivered'],
  settled: [],
  refunded: [],
  cancelled: [],
};

export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  return TRANSITIONS[from]?.includes(to) ?? false;
}

interface UpdateOrderResult {
  ok: boolean;
  order?: Order;
  error?: string;
}

/**
 * 更新订单状态 - 必须经过状态机校验
 * 注意：此函数不做用户权限校验（支付宝 notify 无登录态）
 *      权限校验在调用方做（Server Action 里 auth() 取用户后再 verify）
 */
export async function updateOrderStatus(
  id: string,
  to: OrderStatus
): Promise<UpdateOrderResult> {
  const kv = await getKV();
  const order = await kv.get<Order>(KEYS.order(id));
  if (!order) {
    return { ok: false, error: '订单不存在' };
  }

  if (!canTransition(order.status, to)) {
    return {
      ok: false,
      error: `非法的状态转换：${order.status} → ${to}`,
    };
  }

  const updated: Order = { ...order, status: to };
  await kv.set(KEYS.order(id), updated);
  return { ok: true, order: updated };
}

// ============================================================
// 售后 / 退款
// ============================================================
// 这些操作既要改 status（走状态机校验），又要写 refund 工单字段，
// 所以单独封装，而不是复用纯状态机的 updateOrderStatus。
// ============================================================

/** 可发起售后的状态（已付款后、终止前） */
const REFUNDABLE_FROM: ReadonlyArray<OrderStatus> = ['paid', 'shipped', 'delivered'];

/**
 * 买家发起售后 / 退款申请
 * 注意：不做用户权限校验，调用方（Server Action）负责鉴权 + 所有权
 */
export async function requestRefund(
  id: string,
  reason: string
): Promise<UpdateOrderResult> {
  const kv = await getKV();
  const order = await kv.get<Order>(KEYS.order(id));
  if (!order) return { ok: false, error: '订单不存在' };

  if (!REFUNDABLE_FROM.includes(order.status)) {
    return { ok: false, error: `当前状态「${order.status}」不支持申请售后` };
  }
  if (!canTransition(order.status, 'refunding')) {
    return { ok: false, error: `非法的状态转换：${order.status} → refunding` };
  }

  const updated: Order = {
    ...order,
    status: 'refunding',
    refund: {
      reason: reason.trim() || '未填写原因',
      status: 'pending',
      prevStatus: order.status, // 记录回滚点
      requestedAt: new Date().toISOString(),
    },
  };
  await kv.set(KEYS.order(id), updated);
  return { ok: true, order: updated };
}

/**
 * 商家处理售后：同意退款 or 驳回
 * - 同意：refunding → refunded（终止态）
 * - 驳回：refunding → 回滚到申请前的状态（prevStatus）
 */
export async function resolveRefund(
  id: string,
  approve: boolean,
  rejectReason?: string
): Promise<UpdateOrderResult> {
  const kv = await getKV();
  const order = await kv.get<Order>(KEYS.order(id));
  if (!order) return { ok: false, error: '订单不存在' };

  if (order.status !== 'refunding' || !order.refund) {
    return { ok: false, error: '该订单没有待处理的售后申请' };
  }

  const to: OrderStatus = approve ? 'refunded' : order.refund.prevStatus;
  if (!canTransition('refunding', to)) {
    return { ok: false, error: `非法的状态转换：refunding → ${to}` };
  }

  const updated: Order = {
    ...order,
    status: to,
    refund: {
      ...order.refund,
      status: approve ? 'approved' : 'rejected',
      resolvedAt: new Date().toISOString(),
      rejectReason: approve ? undefined : rejectReason?.trim() || '商家驳回',
    },
  };
  await kv.set(KEYS.order(id), updated);
  return { ok: true, order: updated };
}

// ============================================================
// 结算 / 打款
// ============================================================

/**
 * 平台向商家结算打款
 * - 仅 delivered（已签收、售后期满）可结算
 * - 从货款扣除平台手续费后，把净额记为打款给商家
 */
export async function settleOrder(id: string): Promise<UpdateOrderResult> {
  const kv = await getKV();
  const order = await kv.get<Order>(KEYS.order(id));
  if (!order) return { ok: false, error: '订单不存在' };

  if (!canTransition(order.status, 'settled')) {
    return { ok: false, error: `当前状态「${order.status}」无法结算打款` };
  }

  const grossAmount = order.totalPrice;
  const fee = Math.round(grossAmount * PLATFORM_FEE_RATE * 100) / 100;
  const settlement: OrderSettlement = {
    grossAmount,
    feeRate: PLATFORM_FEE_RATE,
    fee,
    netAmount: Math.round((grossAmount - fee) * 100) / 100,
    settledAt: new Date().toISOString(),
  };

  const updated: Order = { ...order, status: 'settled', settlement };
  await kv.set(KEYS.order(id), updated);
  return { ok: true, order: updated };
}
