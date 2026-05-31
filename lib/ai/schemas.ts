// lib/ai/schemas.ts
// AI 相关的 Zod schema + 派生类型
// ----------------------------------------------------
// 必须单独放，不能放在 'use server' 文件里
// Next.js 规定：'use server' 文件只能 export async function
// ----------------------------------------------------

import { z } from 'zod';

export const ProductCopySchema = z.object({
  title: z.string().describe('商品标题，30 字内'),
  slogan: z.string().describe('一句价值主张，20 字内'),
  bulletPoints: z.array(z.string()).min(3).max(5).describe('3-5 个卖点'),
  description: z.string().describe('详情文案 150-200 字'),
  marketingCopy: z.string().describe('朋友圈或小红书文案 100 字内'),
  seoKeywords: z.array(z.string()).min(3).max(5).describe('3-5 个 SEO 关键词'),
});

export type ProductCopy = z.infer<typeof ProductCopySchema>;

export type GenerateResult =
  | { ok: true; data: ProductCopy }
  | { ok: false; error: string };
