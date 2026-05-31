// app/api/alipay/notify/route.ts
// 支付宝异步通知接收端点 - 真实项目最关键的 endpoint
// ----------------------------------------------------
// 【生产环境注意事项】
// 1. URL 必须公网可访问（支付宝服务器要 POST 到这里）
// 2. 必须先验签再处理
// 3. 必须保证幂等（同一 trade_no 重复通知只生效一次）
// 4. 必须返回字符串 "success"，否则支付宝认为失败会重试
// 5. 处理失败要返回非 success（让支付宝重试）
// 6. 此 endpoint 不需要鉴权（支付宝没有用户登录态）
// ----------------------------------------------------

import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { verifyNotifySignature } from '@/lib/alipay';
import { updateOrderStatus } from '@/lib/orders';

export async function POST(request: Request) {
  // 1. 解析参数（真实场景是 form-urlencoded，演示用 json）
  const params = (await request.json()) as Record<string, string>;

  // 2. 验签（真实项目必做）
  if (!verifyNotifySignature(params)) {
    console.error('[alipay/notify] 验签失败', params);
    return new NextResponse('fail', { status: 400 });
  }

  // 3. 只处理"交易成功"的通知（其它状态直接 success 应答）
  if (params.trade_status !== 'TRADE_SUCCESS') {
    return new NextResponse('success'); // 仍要回 success，避免支付宝重试
  }

  // 4. 更新订单状态（updateOrderStatus 内部会校验状态机）
  //    幂等性：如果订单已经是 paid，状态机校验会拒绝（pending → paid 才合法）
  //    返回 ok=false 但我们仍回 success，告诉支付宝"这个通知我已处理过"
  const result = await updateOrderStatus(params.out_trade_no, 'paid');

  if (!result.ok) {
    // 状态机校验失败可能意味着订单已被支付（幂等场景），这是正常的
    console.warn('[alipay/notify] 订单状态更新被拒绝', {
      orderId: params.out_trade_no,
      reason: result.error,
    });
  } else {
    // 失效相关 SC 缓存，让用户访问时看到最新状态
    revalidatePath(`/order/${params.out_trade_no}`);
    revalidatePath('/me/orders');
    revalidatePath(`/payment/${params.out_trade_no}`);
  }

  // 5. 必须返回纯字符串 "success"（支付宝协议规定）
  return new NextResponse('success');
}
