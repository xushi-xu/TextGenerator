// lib/alipay.ts
// 支付宝 SDK 封装 - 用 KV 存交易数据，自动 30 分钟过期
// ----------------------------------------------------
// 【真实接入说明】
// 1. npm install alipay-sdk
// 2. .env.local 配 ALIPAY_APP_ID / ALIPAY_PRIVATE_KEY / ALIPAY_PUBLIC_KEY
// 3. 把下面的 Mock 替换成真实 SDK 调用
//
// 【为什么交易数据用 KV 而不是内存】
//   - 真实场景支付宝创建交易后，用户可能 5 分钟后才扫码
//   - 那 5 分钟里如果服务重启 / Lambda 冷启动，内存 Map 数据没了
//   - KV 自带过期机制（ex 参数），到点自动清理
// ----------------------------------------------------

import { getKV } from './kv';
import type { AlipayTrade } from '@/types';

const TRADE_TTL_SECONDS = 30 * 60; // 交易 30 分钟过期

const KEYS = {
  trade: (tradeNo: string) => `trade:${tradeNo}`,
};

interface CreateTradeInput {
  outTradeNo: string;
  totalAmount: number;
  subject: string;
}

/**
 * 创建支付宝交易（模拟 alipay.trade.precreate）
 */
export async function createTrade(input: CreateTradeInput): Promise<AlipayTrade> {
  const tradeNo = `2024${Date.now()}${Math.floor(Math.random() * 100000)}`;
  const expireAt = Date.now() + TRADE_TTL_SECONDS * 1000;

  const trade: AlipayTrade = {
    tradeNo,
    outTradeNo: input.outTradeNo,
    qrCodeUrl: `alipays://platformapi/startapp?saId=10000007&qrcode=https://qr.alipay.com/${tradeNo}`,
    totalAmount: input.totalAmount,
    subject: input.subject,
    expireAt,
  };

  const kv = await getKV();
  // 用 ex 参数让 KV 自动过期清理
  await kv.set(KEYS.trade(tradeNo), trade, { ex: TRADE_TTL_SECONDS });
  return trade;
}

/**
 * 查询交易
 */
export async function queryTrade(tradeNo: string): Promise<AlipayTrade | null> {
  const kv = await getKV();
  return await kv.get<AlipayTrade>(KEYS.trade(tradeNo));
}

/**
 * 验证支付宝异步通知签名
 * ⚠️ Mock 实现，仅演示用！真实必须用 SDK 验签
 */
export function verifyNotifySignature(_params: Record<string, string>): boolean {
  return true;
}

export interface AlipayNotifyParams {
  out_trade_no: string;
  trade_no: string;
  trade_status:
    | 'WAIT_BUYER_PAY'
    | 'TRADE_CLOSED'
    | 'TRADE_SUCCESS'
    | 'TRADE_FINISHED';
  total_amount: string;
  buyer_id: string;
  gmt_payment: string;
  sign: string;
  sign_type: 'RSA2';
}
