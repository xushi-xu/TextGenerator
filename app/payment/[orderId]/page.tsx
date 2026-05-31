// app/payment/[orderId]/page.tsx
// 支付页 - SC 取订单 → CC 发起支付 + 轮询
// ----------------------------------------------------
// 架构亮点：
// 1. SC 负责"取订单"（避免支付页加载时多一次客户端请求）
// 2. CC 负责"创建支付 + 轮询状态"（需要交互的部分）
// 3. order 作为 prop 传给 CC，CC 通过 router.refresh() 让 SC 重新执行
//    → SC 拿到新 order → 作为新 prop 传回 CC → CC 检测到 paid → 跳转
// ----------------------------------------------------

import { notFound, redirect } from 'next/navigation';
import { auth } from '@/auth';
import { getOrder } from '@/lib/orders';
import AlipayPayment from '@/components/payment/AlipayPayment';

interface PaymentPageProps {
  params: { orderId: string };
}

export default async function PaymentPage({ params }: PaymentPageProps) {
  const session = await auth();
  if (!session?.user?.id) notFound();

  const order = await getOrder(params.orderId, session.user.id);
  if (!order) notFound();

  // 已支付 / 已取消 / 已发货等状态：直接跳转订单详情
  if (order.status !== 'pending') {
    redirect(`/order/${order.id}`);
  }

  return <AlipayPayment order={order} />;
}

export const metadata = {
  title: '支付宝收银台 - 商场 H5',
};
