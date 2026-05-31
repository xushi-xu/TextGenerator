// lib/actions/ai-actions.ts
// AI 相关 Server Actions
// ----------------------------------------------------
// 关键：用 generateText（普通文本）+ 手动 JSON.parse
// 不用 generateObject —— 它在新版 AI SDK 里会调 OpenAI 的 /responses 接口
// DeepSeek / 通义千问 / 其他 OpenAI-compatible 厂商都没这个接口，会 404
// ----------------------------------------------------

'use server';

import { generateText } from 'ai';
import { auth } from '@/auth';
import { aiModel } from '@/lib/ai/client';
import { SYSTEM_PROMPT, buildUserPrompt, type CopyStyle } from '@/lib/ai/prompts';
import { ProductCopySchema, type GenerateResult } from '@/lib/ai/schemas';

interface GenerateInput {
  productCategory: string;
  targetAudience?: string;
  keyFeatures?: string[];
  style: CopyStyle;
}

/** 去掉 LLM 偶尔输出的 ```json 代码块包装 */
function stripMarkdownCodeFence(s: string): string {
  return s
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '')
    .trim();
}

export async function generateProductCopy(
  input: GenerateInput
): Promise<GenerateResult> {
  const session = await auth();
  if (!session?.user?.id) return { ok: false, error: '请先登录' };
  if (!input.productCategory?.trim()) {
    return { ok: false, error: '请填写商品品类' };
  }
  if (!process.env.DEEPSEEK_API_KEY) {
    return {
      ok: false,
      error: '未配置 DEEPSEEK_API_KEY，请在 .env.local 添加后重启 dev server',
    };
  }

  try {
    // === 用 generateText 拿原始文本 ===
    const { text } = await generateText({
      model: aiModel,
      system:
        SYSTEM_PROMPT +
        '\n\n⚠️ 严格要求：直接输出合法 JSON，不要 markdown 代码块、不要任何解释。',
      prompt: buildUserPrompt(input),
      temperature: 0.8,
    });

    // === 手动解析 + Zod 校验 ===
    const cleaned = stripMarkdownCodeFence(text);
    let parsed: unknown;
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      console.error('[generateProductCopy] AI 输出非 JSON:', text);
      return { ok: false, error: 'AI 输出格式异常，请点"换一批"重试' };
    }

    const validated = ProductCopySchema.safeParse(parsed);
    if (!validated.success) {
      console.error('[generateProductCopy] 字段校验失败:', validated.error);
      return { ok: false, error: 'AI 输出字段不完整，请点"换一批"重试' };
    }

    return { ok: true, data: validated.data };
  } catch (e) {
    console.error('[generateProductCopy] AI 调用失败：', e);
    return {
      ok: false,
      error:
        e instanceof Error
          ? `AI 生成失败：${e.message}`
          : 'AI 生成失败，请稍后重试',
    };
  }
}
