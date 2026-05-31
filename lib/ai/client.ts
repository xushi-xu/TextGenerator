// lib/ai/client.ts
// AI 模型客户端 - DeepSeek（OpenAI 兼容厂商）
// ----------------------------------------------------
// 为什么不用 @ai-sdk/openai 的 createOpenAI？
//   - 它 v2+ 默认走 OpenAI 新的 /v1/responses 接口
//   - DeepSeek / 通义 / 智谱 / 文心一言等国产 LLM 都没这接口 → 404
//   - createOpenAI 的 compatibility 选项在 v2 已被移除
//
// 正解：用 @ai-sdk/openai-compatible
//   - 专门为 OpenAI 兼容厂商设计
//   - 永远走 /v1/chat/completions（业内标准）
//   - 适配 DeepSeek / 通义 / 智谱 / 月之暗面 / 任何兼容 OpenAI 协议的服务
// ----------------------------------------------------

import { createOpenAICompatible } from '@ai-sdk/openai-compatible';

export const deepseek = createOpenAICompatible({
  name: 'deepseek',
  apiKey: process.env.DEEPSEEK_API_KEY ?? '',
  baseURL: 'https://api.deepseek.com/v1',
});

/** 主用：通用对话，便宜 + 中文好 */
export const aiModel = deepseek.chatModel('deepseek-chat');
