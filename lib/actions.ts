// lib/actions.ts
// Server Actions - 服务端函数，可被客户端直接 await 调用
// ----------------------------------------------------
// 'use server' 顶部声明：本文件所有导出的 async 函数都是 Server Action
// Next.js 会自动：
//   1. 把这些函数注册成隐藏的 endpoint（POST /...）
//   2. 客户端 import 时编译成"调用 endpoint"的代理
//   3. 自动序列化参数 / 反序列化返回值
//   4. 自动 CSRF 保护
//
// 输入参数限制：必须是「可序列化」的（字符串/数字/对象/FormData）
// 不能传函数、Symbol、Promise、DOM 元素
// ----------------------------------------------------

'use server';

import { revalidatePath } from 'next/cache';
import { auth } from '@/auth';
import { createTrade } from './alipay';
import {
  getOrder,
  requestRefund,
  resolveRefund,
  saveOrder,
  settleOrder,
  updateOrderStatus,
} from './orders';
import type {
  ActionResult,
  AlipayTrade,
  CreateOrderInput,
  Order,
  OrderStatus,
} from '@/types';

/** 公共：检查用户是否登录，返回 userId 或抛错 */
async function requireUserId(): Promise<{ ok: true; userId: string } | { ok: false; error: string }> {
  const session = await auth();
  if (!session?.user?.id) {
    return { ok: false, error: '请先登录' };
  }
  return { ok: true, userId: session.user.id };
}

/** 公共：要求当前用户是 admin */
async function requireAdmin(): Promise<{ ok: true } | { ok: false; error: string }> {
  const session = await auth();
  if (!session?.user) return { ok: false, error: '请先登录' };
  if (session.user.role !== 'admin') {
    return { ok: false, error: '无权访问（需要管理员权限）' };
  }
  return { ok: true };
}

/**
 * 创建订单
 * 真实项目里这里会做：
 *   - 鉴权（cookies()/headers() 取登录态）
 *   - 库存检查 + 扣减
 *   - 调支付网关
 *   - 写订单 + 写库存事务
 */
export async function createOrder(
  input: CreateOrderInput
): Promise<ActionResult<{ orderId: string }>> {
  // === 服务端校验（重要：客户端校验不可信） ===
  if (!input.items || input.items.length === 0) {
    return { ok: false, error: '购物车是空的，无法下单' };
  }

  const { name, phone, address } = input.shippingAddress;
  if (!name?.trim()) return { ok: false, error: '请填写收货人姓名' };
  if (!/^1\d{10}$/.test(phone)) return { ok: false, error: '手机号格式不正确' };
  if (!address?.trim() || address.trim().length < 5) {
    return { ok: false, error: '收货地址过短' };
  }

  // 鉴权：必须登录才能下单
  const authCheck = await requireUserId();
  if (!authCheck.ok) return { ok: false, error: authCheck.error };

  try {
    const order: Order = await saveOrder(input, authCheck.userId);

    revalidatePath('/me');
    revalidatePath('/me/orders');

    return { ok: true, data: { orderId: order.id } };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : '订单创建失败',
    };
  }
}

// ============================================================
// 订单状态机相关 Action
// ============================================================
// 这些 Action 都是「状态机驱动」的：
//   - 不直接操作 order.status
//   - 而是调 updateOrderStatus(id, targetStatus)
//   - 由 lib/orders.ts 的状态机校验是否合法
// 这样如果业务规则改了（比如允许 shipped 退回 paid），只改一处。
// ============================================================

/** 通用：执行一次状态转换 + 失效相关页面缓存 */
async function transitionOrderStatus(
  orderId: string,
  to: OrderStatus
): Promise<ActionResult<{ status: OrderStatus }>> {
  if (!orderId) return { ok: false, error: '订单号缺失' };

  // 鉴权 + 所有权校验
  const authCheck = await requireUserId();
  if (!authCheck.ok) return { ok: false, error: authCheck.error };

  const order = await getOrder(orderId, authCheck.userId);
  if (!order) return { ok: false, error: '订单不存在或无权操作' };

  const result = await updateOrderStatus(orderId, to);
  if (!result.ok || !result.order) {
    return { ok: false, error: result.error ?? '操作失败' };
  }

  revalidatePath(`/order/${orderId}`);
  revalidatePath('/me/orders');
  revalidatePath('/me');

  return { ok: true, data: { status: result.order.status } };
}

/**
 * 创建支付宝支付（生成二维码 / 跳转 URL）
 */
export async function createAlipayPayment(
  orderId: string
): Promise<ActionResult<AlipayTrade>> {
  if (!orderId) return { ok: false, error: '订单号缺失' };

  const authCheck = await requireUserId();
  if (!authCheck.ok) return { ok: false, error: authCheck.error };

  const order = await getOrder(orderId, authCheck.userId);
  if (!order) return { ok: false, error: '订单不存在或无权访问' };

  if (order.status !== 'pending') {
    return {
      ok: false,
      error: `当前订单状态为「${order.status}」，无法支付`,
    };
  }

  try {
    const trade = await createTrade({
      outTradeNo: order.id,
      totalAmount: order.totalPrice,
      subject: order.items[0]?.name ?? '商品订单',
    });

    return { ok: true, data: trade };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : '创建支付失败',
    };
  }
}

/**
 * 旧版：直接将订单标为已支付（保留供测试或非支付场景使用）
 */
export async function payOrder(orderId: string) {
  return transitionOrderStatus(orderId, 'paid');
}

/** 用户取消订单（仅 pending/paid 状态可用） */
export async function cancelOrder(orderId: string) {
  return transitionOrderStatus(orderId, 'cancelled');
}

/** 商家发货（演示按钮，真实场景这是后台运营操作） */
export async function shipOrder(orderId: string) {
  return transitionOrderStatus(orderId, 'shipped');
}

/** 用户确认收货 */
export async function confirmDelivery(orderId: string) {
  return transitionOrderStatus(orderId, 'delivered');
}

// ============================================================
// 售后 / 退款 Action（买家发起）
// ============================================================

/**
 * 买家申请售后 / 退款
 * 仅 paid / shipped / delivered 状态可发起，需填写原因
 */
export async function requestRefundAction(
  orderId: string,
  reason: string
): Promise<ActionResult<{ status: OrderStatus }>> {
  if (!orderId) return { ok: false, error: '订单号缺失' };
  if (!reason?.trim()) return { ok: false, error: '请填写退款原因' };

  const authCheck = await requireUserId();
  if (!authCheck.ok) return { ok: false, error: authCheck.error };

  // 所有权校验
  const order = await getOrder(orderId, authCheck.userId);
  if (!order) return { ok: false, error: '订单不存在或无权操作' };

  const result = await requestRefund(orderId, reason);
  if (!result.ok || !result.order) {
    return { ok: false, error: result.error ?? '申请失败' };
  }

  revalidatePath(`/order/${orderId}`);
  revalidatePath('/me/orders');
  revalidatePath('/admin/orders');
  revalidatePath(`/admin/orders/${orderId}`);

  return { ok: true, data: { status: result.order.status } };
}

// ============================================================
// 售后审核 + 结算打款 Action（Admin 专属）
// ============================================================

/** 通用：失效订单相关的所有缓存页面 */
function revalidateOrder(orderId: string) {
  revalidatePath('/admin');
  revalidatePath('/admin/orders');
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath(`/order/${orderId}`);
  revalidatePath('/me/orders');
  revalidatePath('/me');
}

/** Admin：同意退款（refunding → refunded） */
export async function adminApproveRefund(
  orderId: string
): Promise<ActionResult<{ status: OrderStatus }>> {
  const adminCheck = await requireAdmin();
  if (!adminCheck.ok) return { ok: false, error: adminCheck.error };

  const result = await resolveRefund(orderId, true);
  if (!result.ok || !result.order) {
    return { ok: false, error: result.error ?? '操作失败' };
  }
  revalidateOrder(orderId);
  return { ok: true, data: { status: result.order.status } };
}

/** Admin：驳回退款（refunding → 回滚到申请前状态） */
export async function adminRejectRefund(
  orderId: string,
  rejectReason?: string
): Promise<ActionResult<{ status: OrderStatus }>> {
  const adminCheck = await requireAdmin();
  if (!adminCheck.ok) return { ok: false, error: adminCheck.error };

  const result = await resolveRefund(orderId, false, rejectReason);
  if (!result.ok || !result.order) {
    return { ok: false, error: result.error ?? '操作失败' };
  }
  revalidateOrder(orderId);
  return { ok: true, data: { status: result.order.status } };
}

/** Admin：结算打款给商家（delivered → settled） */
export async function adminSettleOrder(
  orderId: string
): Promise<ActionResult<{ status: OrderStatus }>> {
  const adminCheck = await requireAdmin();
  if (!adminCheck.ok) return { ok: false, error: adminCheck.error };

  const result = await settleOrder(orderId);
  if (!result.ok || !result.order) {
    return { ok: false, error: result.error ?? '结算失败' };
  }
  revalidateOrder(orderId);
  return { ok: true, data: { status: result.order.status } };
}

// ============================================================
// Admin 专属 Actions - 跨用户操作，需 admin 权限
// ============================================================

/** Admin 强制改订单状态（绕过用户所有权检查，但仍走状态机） */
export async function adminUpdateOrderStatus(
  orderId: string,
  to: OrderStatus
): Promise<ActionResult<{ status: OrderStatus }>> {
  const adminCheck = await requireAdmin();
  if (!adminCheck.ok) return { ok: false, error: adminCheck.error };

  const result = await updateOrderStatus(orderId, to);
  if (!result.ok || !result.order) {
    return { ok: false, error: result.error ?? '操作失败' };
  }

  // 失效相关页面缓存
  revalidatePath('/admin');
  revalidatePath('/admin/orders');
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath(`/order/${orderId}`);
  revalidatePath('/me/orders');

  return { ok: true, data: { status: result.order.status } };
}
