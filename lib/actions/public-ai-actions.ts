// lib/actions/public-ai-actions.ts
// 公开版 AI Server Action - 含 IP 维度每日限流
// ----------------------------------------------------
// 限流策略：每个 IP 每天 5 次
// 存储：复用项目的 KV 抽象层
//   - 本地：内存 Map（重启 dev server 会清零）
//   - Vercel 上：Vercel KV（真持久化）
// ----------------------------------------------------

'use server';

import { headers } from 'next/headers';
import { generateText } from 'ai';
import { aiModel } from '@/lib/ai/client';
import { getKV } from '@/lib/kv';
import { SYSTEM_PROMPT, buildUserPrompt, type CopyStyle } from '@/lib/ai/prompts';
import { ProductCopySchema, type ProductCopy } from '@/lib/ai/schemas';

// === 限流配置 ===
const DAILY_LIMIT = 5;

// === 公开版返回类型（含剩余次数）===
export type PublicGenerateResult =
  | { ok: true; data: ProductCopy; remaining: number }
  | { ok: false; error: string; remaining?: number };

interface GenerateInput {
  productCategory: string;
  targetAudience?: string;
  keyFeatures?: string[];
  style: CopyStyle;
}

/** 从请求头提取客户端 IP */
function getClientIp(): string {
  const h = headers();
  // Vercel / 反向代理透传的真实 IP
  const xff = h.get('x-forwarded-for');
  if (xff) return xff.split(',')[0]?.trim() ?? 'unknown';
  const xri = h.get('x-real-ip');
  if (xri) return xri;
  // 兜底
  return 'localhost';
}

/** 取今天的日期字符串（用于 key 拼接 + 天级别隔离） */
function todayKey(): string {
  return new Date().toISOString().slice(0, 10); // 2026-05-29
}

/**
 * 检查并消耗一次限额
 * @returns { allowed: 能否继续, remaining: 用完此次后剩多少 }
 */
async function consumeRateLimit(
  ip: string
): Promise<{ allowed: boolean; remaining: number }> {
  const kv = await getKV();
  const key = `rl:copy:${ip}:${todayKey()}`;

  const current = (await kv.get<number>(key)) ?? 0;
  if (current >= DAILY_LIMIT) {
    return { allowed: false, remaining: 0 };
  }

  // 写入 +1，TTL 设置 24 小时自动清理
  await kv.set(key, current + 1, { ex: 24 * 60 * 60 });
  return { allowed: true, remaining: DAILY_LIMIT - (current + 1) };
}

/** 只查询剩余次数，不消耗（用于 UI 显示） */
export async function getMyRemaining(): Promise<number> {
  const kv = await getKV();
  const key = `rl:copy:${getClientIp()}:${todayKey()}`;
  const used = (await kv.get<number>(key)) ?? 0;
  return Math.max(0, DAILY_LIMIT - used);
}

function stripMarkdownCodeFence(s: string): string {
  return s
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '')
    .trim();
}

export async function generateProductCopyPublic(
  input: GenerateInput
): Promise<PublicGenerateResult> {
  if (!input.productCategory?.trim()) {
    return { ok: false, error: '请填写商品品类' };
  }

  if (!process.env.DEEPSEEK_API_KEY) {
    return { ok: false, error: 'AI 服务暂未配置，请稍后再试' };
  }

  // === 限流检查（一定要在调 AI 前做，省钱 + 防滥用）===
  const ip = getClientIp();
  const limit = await consumeRateLimit(ip);
  if (!limit.allowed) {
    return {
      ok: false,
      error: `您今日的免费额度已用完（${DAILY_LIMIT} 次/天）。明天再来或登录解锁更多次数～`,
      remaining: 0,
    };
  }

  try {
    const { text } = await generateText({
      model: aiModel,
      system:
        SYSTEM_PROMPT +
        '\n\n⚠️ 严格要求：直接输出合法 JSON，不要 markdown 代码块、不要任何解释。',
      prompt: buildUserPrompt(input),
      temperature: 0.85,
    });

    const cleaned = stripMarkdownCodeFence(text);
    let parsed: unknown;
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      return {
        ok: false,
        error: 'AI 输出格式异常，请点"重新生成"重试',
        remaining: limit.remaining,
      };
    }

    const validated = ProductCopySchema.safeParse(parsed);
    if (!validated.success) {
      return {
        ok: false,
        error: 'AI 输出字段不完整，请点"重新生成"重试',
        remaining: limit.remaining,
      };
    }

    return { ok: true, data: validated.data, remaining: limit.remaining };
  } catch (e) {
    console.error('[generateProductCopyPublic] AI 调用失败：', e);
    return {
      ok: false,
      error: e instanceof Error ? `生成失败：${e.message}` : '生成失败，请稍后重试',
      remaining: limit.remaining,
    };
  }
}
