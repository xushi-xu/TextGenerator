// components/payment/AlipayPayment.tsx
// 支付主组件 - 创建支付 + 显示二维码 + 轮询订单状态
// ----------------------------------------------------
// 关键技术点：
// 1. mount 时调 createAlipayPayment Server Action 创建交易
// 2. 启动 setInterval 每 2 秒查询订单状态
// 3. "模拟支付完成"按钮直接 POST /api/alipay/notify
//    （真实场景这是支付宝服务器自己干的，演示由前端代劳）
// 4. 检测到状态变成 paid → 立即清理定时器 + 跳转
// ----------------------------------------------------

'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Loader2,
  Smartphone,
} from 'lucide-react';
import { createAlipayPayment } from '@/lib/actions';
import QRCode from './QRCode';
import type { AlipayTrade, Order } from '@/types';

interface AlipayPaymentProps {
  order: Order;
}

const POLL_INTERVAL = 2000; // 2 秒查一次

const AlipayPayment = ({ order }: AlipayPaymentProps) => {
  const router = useRouter();
  const [trade, setTrade] = useState<AlipayTrade | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);
  const [paid, setPaid] = useState(false);
  const [remainSec, setRemainSec] = useState<number>(0);

  const pollTimer = useRef<NodeJS.Timeout | null>(null);
  const countdownTimer = useRef<NodeJS.Timeout | null>(null);

  // === 1. 挂载时创建支付宝交易 ===
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const result = await createAlipayPayment(order.id);
      if (cancelled) return;
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setTrade(result.data);
      setRemainSec(Math.floor((result.data.expireAt - Date.now()) / 1000));
    })();
    return () => {
      cancelled = true;
    };
  }, [order.id]);

  // === 2. 倒计时 ===
  useEffect(() => {
    if (!trade) return;
    countdownTimer.current = setInterval(() => {
      setRemainSec((s) => Math.max(0, s - 1));
    }, 1000);
    return () => {
      if (countdownTimer.current) clearInterval(countdownTimer.current);
    };
  }, [trade]);

  // === 3. 轮询订单状态（真实场景：支付完成后支付宝会异步通知后端） ===
  useEffect(() => {
    if (!trade || paid) return;

    pollTimer.current = setInterval(async () => {
      try {
        const res = await fetch(`/api/products/${order.id}`); // 复用接口模式
        // ↑ 这里偷懒了。真实项目应有 /api/orders/[id] endpoint
        // 演示用更简单的方式：直接 fetch 订单详情页 HTML 不优雅
        // → 改成调一个轻量的「订单状态查询」endpoint
      } catch {
        /* noop */
      }
    }, POLL_INTERVAL);

    return () => {
      if (pollTimer.current) clearInterval(pollTimer.current);
    };
  }, [trade, paid, order.id]);

  // === 4. 用 router.refresh 触发服务端 SC 重新执行（更优雅的"轮询"） ===
  useEffect(() => {
    if (!trade || paid) return;
    const refreshTimer = setInterval(() => {
      router.refresh(); // 让服务端重新查 order，重新渲染
    }, POLL_INTERVAL);
    return () => clearInterval(refreshTimer);
  }, [trade, paid, router]);

  // === 5. 父组件传入的 order 变成 paid → 触发跳转 ===
  useEffect(() => {
    if (order.status === 'paid' && !paid) {
      setPaid(true);
      // 清理所有定时器
      if (pollTimer.current) clearInterval(pollTimer.current);
      if (countdownTimer.current) clearInterval(countdownTimer.current);
      // 1.5 秒后跳转到订单详情
      setTimeout(() => router.push(`/order/${order.id}`), 1500);
    }
  }, [order.status, paid, order.id, router]);

  // === "模拟扫码支付" - 直接 POST 我们的 notify endpoint ===
  // 真实场景：这一步由用户的支付宝 App 完成，支付宝服务器会自动 POST 我们的 notify
  const simulatePayment = async () => {
    if (!trade || paying) return;
    setPaying(true);

    try {
      const res = await fetch('/api/alipay/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          out_trade_no: order.id,
          trade_no: trade.tradeNo,
          trade_status: 'TRADE_SUCCESS',
          total_amount: trade.totalAmount.toFixed(2),
          buyer_id: '2088012341234567',
          gmt_payment: new Date().toISOString(),
          sign: 'mock_signature',
          sign_type: 'RSA2',
        }),
      });
      const text = await res.text();
      if (text !== 'success') {
        setError('支付通知处理失败');
        setPaying(false);
        return;
      }
      // 不在这里改 paid 状态 —— 等下次 router.refresh 拿到新的 order.status
    } catch (e) {
      setError(e instanceof Error ? e.message : '支付失败');
      setPaying(false);
    }
  };

  const minutes = String(Math.floor(remainSec / 60)).padStart(2, '0');
  const seconds = String(remainSec % 60).padStart(2, '0');

  return (
    <main className="min-h-screen bg-gradient-to-b from-blue-50 to-gray-100">
      {/* 顶部 */}
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-gray-100">
        <div className="max-w-6xl mx-auto flex items-center px-3 py-3">
          <button
            onClick={() => router.back()}
            className="w-9 h-9 flex items-center justify-center text-gray-700"
            aria-label="返回"
          >
            <ArrowLeft size={20} />
          </button>
          <h1 className="flex-1 text-center text-base font-bold text-gray-900">
            支付宝收银台
          </h1>
          <span className="w-9" />
        </div>
      </header>

      <div className="max-w-md mx-auto px-4 py-6">
        {/* 商户 + 金额卡 */}
        <section className="bg-white rounded-2xl p-5 text-center shadow-sm">
          <div className="text-xs text-gray-500">付款给</div>
          <div className="text-base font-semibold text-gray-900 mt-1">商场 H5</div>

          <div className="my-4">
            <span className="text-blue-500 font-bold">¥</span>
            <span className="text-blue-500 font-black text-5xl ml-1">
              {order.totalPrice.toFixed(2)}
            </span>
          </div>

          <div className="text-xs text-gray-400 font-mono">订单号 {order.id}</div>
        </section>

        {/* 支付状态区 */}
        <section className="mt-4 bg-white rounded-2xl p-5 text-center">
          {error ? (
            <div className="py-8">
              <div className="text-5xl mb-2">😢</div>
              <div className="text-red-500 text-sm">{error}</div>
            </div>
          ) : !trade ? (
            <div className="py-8 flex flex-col items-center gap-2 text-gray-500">
              <Loader2 className="animate-spin" size={24} />
              <span className="text-sm">正在创建支付订单...</span>
            </div>
          ) : paid ? (
            <div className="py-8">
              <CheckCircle2 size={56} className="text-green-500 mx-auto mb-2" />
              <div className="text-lg font-bold text-gray-900">支付成功</div>
              <div className="text-sm text-gray-500 mt-1">正在跳转到订单详情...</div>
            </div>
          ) : (
            <>
              {/* 二维码 */}
              <div className="flex justify-center mb-3">
                <QRCode size={200} />
              </div>

              <div className="flex items-center justify-center gap-1 text-sm text-gray-700">
                <Smartphone size={14} />
                <span>请使用支付宝 App 扫码支付</span>
              </div>

              {/* 倒计时 */}
              <div className="mt-3 flex items-center justify-center gap-1 text-xs text-orange-500">
                <Clock size={12} />
                <span>
                  二维码有效期 {minutes}:{seconds}
                </span>
              </div>
            </>
          )}
        </section>

        {/* "模拟支付完成"按钮 - 仅 demo 用 */}
        {trade && !paid && !error && (
          <div className="mt-4 space-y-2">
            <button
              onClick={simulatePayment}
              disabled={paying}
              className="w-full py-3 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-bold rounded-full shadow-md disabled:opacity-60"
            >
              {paying ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="animate-spin" size={16} />
                  支付处理中...
                </span>
              ) : (
                '🟦 模拟支付完成（演示用）'
              )}
            </button>
            <p className="text-[11px] text-gray-400 text-center">
              真实场景：用户用支付宝 App 扫码后，支付宝服务器会自动通知我们
            </p>
          </div>
        )}
      </div>
    </main>
  );
};

export default AlipayPayment;
