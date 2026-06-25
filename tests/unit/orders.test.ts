// tests/unit/orders.test.ts
// 订单状态机 + 售后 / 结算领域函数单元测试
// ----------------------------------------------------
// 无需 mock：lib/kv 在缺省环境变量时自动走内存实现，
// 每个用例用 saveOrder 生成唯一订单 ID，天然隔离。
// ----------------------------------------------------

import { describe, it, expect } from 'vitest';
import {
  saveOrder,
  updateOrderStatus,
  canTransition,
  requestRefund,
  resolveRefund,
  settleOrder,
  PLATFORM_FEE_RATE,
} from '@/lib/orders';
import type { CreateOrderInput, Order, OrderStatus } from '@/types';

const USER = 'user-test';

const input: CreateOrderInput = {
  items: [
    { productId: 1, name: '测试商品', image: '/x.png', price: 100, quantity: 2 },
  ],
  shippingAddress: { name: '张三', phone: '13800000000', address: '某省某市某街道 1 号' },
};

/** 新建一笔订单并沿 happy path 推进到指定状态，返回订单 */
async function makeOrder(target: OrderStatus = 'pending'): Promise<Order> {
  const order = await saveOrder(input, USER);
  const path: OrderStatus[] = ['paid', 'shipped', 'delivered'];
  const targetIdx = path.indexOf(target);
  for (let i = 0; i <= targetIdx; i++) {
    await updateOrderStatus(order.id, path[i]);
  }
  return order;
}

describe('canTransition - 状态机合法性', () => {
  it('happy path 全程合法', () => {
    expect(canTransition('pending', 'paid')).toBe(true);
    expect(canTransition('paid', 'shipped')).toBe(true);
    expect(canTransition('shipped', 'delivered')).toBe(true);
    expect(canTransition('delivered', 'settled')).toBe(true);
  });

  it('售后分支合法', () => {
    expect(canTransition('paid', 'refunding')).toBe(true);
    expect(canTransition('shipped', 'refunding')).toBe(true);
    expect(canTransition('delivered', 'refunding')).toBe(true);
    expect(canTransition('refunding', 'refunded')).toBe(true);
    // 驳回回滚
    expect(canTransition('refunding', 'delivered')).toBe(true);
  });

  it('非法跳转被拒绝', () => {
    expect(canTransition('pending', 'shipped')).toBe(false);
    expect(canTransition('pending', 'refunding')).toBe(false); // 未付款不能售后
    expect(canTransition('shipped', 'settled')).toBe(false); // 必须先签收
    expect(canTransition('delivered', 'shipped')).toBe(false);
  });

  it('终止态无任何出边', () => {
    const terminals: OrderStatus[] = ['settled', 'refunded', 'cancelled'];
    const all: OrderStatus[] = [
      'pending', 'paid', 'shipped', 'delivered',
      'settled', 'refunding', 'refunded', 'cancelled',
    ];
    for (const from of terminals) {
      for (const to of all) {
        expect(canTransition(from, to)).toBe(false);
      }
    }
  });
});

describe('requestRefund - 买家发起售后', () => {
  it('已付款订单可申请，写入工单并转 refunding', async () => {
    const order = await makeOrder('paid');
    const res = await requestRefund(order.id, '商品质量问题');
    expect(res.ok).toBe(true);
    expect(res.order?.status).toBe('refunding');
    expect(res.order?.refund).toMatchObject({
      reason: '商品质量问题',
      status: 'pending',
      prevStatus: 'paid', // 回滚点已记录
    });
  });

  it('已签收订单也可申请（售后期内）', async () => {
    const order = await makeOrder('delivered');
    const res = await requestRefund(order.id, '不想要了');
    expect(res.ok).toBe(true);
    expect(res.order?.refund?.prevStatus).toBe('delivered');
  });

  it('未付款订单不可申请售后', async () => {
    const order = await makeOrder('pending');
    const res = await requestRefund(order.id, '随便');
    expect(res.ok).toBe(false);
  });

  it('空原因兜底为占位文案', async () => {
    const order = await makeOrder('paid');
    const res = await requestRefund(order.id, '   ');
    expect(res.order?.refund?.reason).toBe('未填写原因');
  });
});

describe('resolveRefund - 商家审核售后', () => {
  it('同意退款 → refunded（终止态）', async () => {
    const order = await makeOrder('shipped');
    await requestRefund(order.id, '协商一致');
    const res = await resolveRefund(order.id, true);
    expect(res.ok).toBe(true);
    expect(res.order?.status).toBe('refunded');
    expect(res.order?.refund?.status).toBe('approved');
    expect(res.order?.refund?.resolvedAt).toBeTruthy();
  });

  it('驳回退款 → 回滚到申请前状态并记录理由', async () => {
    const order = await makeOrder('delivered');
    await requestRefund(order.id, '想退');
    const res = await resolveRefund(order.id, false, '已超过售后时效');
    expect(res.ok).toBe(true);
    expect(res.order?.status).toBe('delivered'); // 回滚
    expect(res.order?.refund?.status).toBe('rejected');
    expect(res.order?.refund?.rejectReason).toBe('已超过售后时效');
  });

  it('没有待处理工单时拒绝', async () => {
    const order = await makeOrder('paid');
    const res = await resolveRefund(order.id, true);
    expect(res.ok).toBe(false);
  });
});

describe('settleOrder - 结算打款', () => {
  it('已签收订单结算，手续费与净额计算正确', async () => {
    const order = await makeOrder('delivered');
    const res = await settleOrder(order.id);
    expect(res.ok).toBe(true);
    expect(res.order?.status).toBe('settled');

    const gross = 200; // 100 * 2
    const fee = Math.round(gross * PLATFORM_FEE_RATE * 100) / 100;
    expect(res.order?.settlement).toMatchObject({
      grossAmount: gross,
      feeRate: PLATFORM_FEE_RATE,
      fee,
      netAmount: gross - fee,
    });
  });

  it('未签收订单不可结算', async () => {
    const order = await makeOrder('paid');
    const res = await settleOrder(order.id);
    expect(res.ok).toBe(false);
  });
});

describe('全流程闭环集成', () => {
  it('浏览→付款→发货→签收→打款', async () => {
    const order = await saveOrder(input, USER);
    expect(order.status).toBe('pending');
    expect((await updateOrderStatus(order.id, 'paid')).order?.status).toBe('paid');
    expect((await updateOrderStatus(order.id, 'shipped')).order?.status).toBe('shipped');
    expect((await updateOrderStatus(order.id, 'delivered')).order?.status).toBe('delivered');
    expect((await settleOrder(order.id)).order?.status).toBe('settled');
  });

  it('付款后走售后并退款成功', async () => {
    const order = await saveOrder(input, USER);
    await updateOrderStatus(order.id, 'paid');
    expect((await requestRefund(order.id, '不想要了')).order?.status).toBe('refunding');
    expect((await resolveRefund(order.id, true)).order?.status).toBe('refunded');
  });
});
