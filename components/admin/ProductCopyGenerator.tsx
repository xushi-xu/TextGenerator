// components/admin/ProductCopyGenerator.tsx
// AI 商品文案生成器 - 演示页面
// ----------------------------------------------------

'use client';

import { useState, useTransition } from 'react';
import { Sparkles, Copy, RefreshCw, Check, AlertCircle } from 'lucide-react';
import { generateProductCopy } from '@/lib/actions/ai-actions';
import type { ProductCopy } from '@/lib/ai/schemas';
import type { CopyStyle } from '@/lib/ai/prompts';

const STYLES: { key: CopyStyle; label: string; emoji: string; desc: string }[] = [
  { key: 'planting', label: '种草风', emoji: '🌸', desc: '小红书安利感' },
  { key: 'professional', label: '专业风', emoji: '💼', desc: '理性参数对比' },
  { key: 'value', label: '性价比', emoji: '💰', desc: '算账思维' },
  { key: 'urgency', label: '紧迫风', emoji: '🔥', desc: '直播限时感' },
];

const EXAMPLES = [
  { category: '意式咖啡机', audience: '30 岁职场女性', features: '20Bar 高压、自动奶泡、3 秒预热' },
  { category: '便携蓝牙音箱', audience: '户外露营爱好者', features: 'IPX7 防水、24h 续航、360° 环绕音' },
  { category: '空气炸锅', audience: '一人食独居党', features: '4L 大容量、无油烟、可视化窗口' },
];

export default function ProductCopyGenerator() {
  const [category, setCategory] = useState(EXAMPLES[0].category);
  const [audience, setAudience] = useState(EXAMPLES[0].audience);
  const [features, setFeatures] = useState(EXAMPLES[0].features);
  const [style, setStyle] = useState<CopyStyle>('planting');
  const [result, setResult] = useState<ProductCopy | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleGenerate = () => {
    setError(null);
    startTransition(async () => {
      const r = await generateProductCopy({
        productCategory: category,
        targetAudience: audience,
        keyFeatures: features.split(/[、,，]/).map((s) => s.trim()).filter(Boolean),
        style,
      });
      if (r.ok) {
        setResult(r.data);
      } else {
        setError(r.error);
      }
    });
  };

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  const useExample = (idx: number) => {
    setCategory(EXAMPLES[idx].category);
    setAudience(EXAMPLES[idx].audience);
    setFeatures(EXAMPLES[idx].features);
  };

  return (
    <div className="p-8 max-w-5xl">
      {/* 标题 */}
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Sparkles className="text-purple-500" size={24} />
          AI 商品文案生成
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          输入商品信息 + 选择风格 → 自动生成全套销售文案
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* === 左侧：输入区 === */}
        <section className="bg-white rounded-xl p-6 border border-slate-200 space-y-4">
          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-slate-700">
              商品品类 <span className="text-red-500">*</span>
            </label>
            <input
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="如：意式咖啡机"
              className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:border-purple-400 focus:ring-4 focus:ring-purple-50 outline-none transition-all"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-slate-700">目标人群</label>
            <input
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              placeholder="如：30 岁职场女性"
              className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:border-purple-400 focus:ring-4 focus:ring-purple-50 outline-none transition-all"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-slate-700">
              已知卖点
              <span className="text-xs text-slate-400 ml-1 font-normal">（用、或逗号分隔）</span>
            </label>
            <textarea
              value={features}
              onChange={(e) => setFeatures(e.target.value)}
              rows={3}
              placeholder="如：20Bar 高压、自动奶泡、3 秒预热"
              className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:border-purple-400 focus:ring-4 focus:ring-purple-50 outline-none transition-all resize-none"
            />
          </div>

          {/* 风格选择 */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">文案风格</label>
            <div className="grid grid-cols-2 gap-2">
              {STYLES.map((s) => (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => setStyle(s.key)}
                  className={`p-3 rounded-lg text-sm border-2 transition-all text-left ${
                    style === s.key
                      ? 'border-purple-500 bg-purple-50 text-purple-700'
                      : 'border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <div className="font-semibold flex items-center gap-1">
                    <span>{s.emoji}</span>
                    <span>{s.label}</span>
                  </div>
                  <div className="text-[11px] opacity-70 mt-0.5">{s.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* 一键填示例 */}
          <div className="border-t border-slate-100 pt-3">
            <div className="text-xs text-slate-500 mb-2">快速试用：</div>
            <div className="flex flex-wrap gap-2">
              {EXAMPLES.map((e, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => useExample(i)}
                  className="text-xs px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-full transition-colors"
                >
                  {e.category}
                </button>
              ))}
            </div>
          </div>

          {/* 生成按钮 */}
          <button
            type="button"
            onClick={handleGenerate}
            disabled={isPending}
            className="w-full py-3 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-bold rounded-xl shadow-md disabled:opacity-60 disabled:cursor-wait flex items-center justify-center gap-2 transition-all"
          >
            {isPending ? (
              <>
                <RefreshCw className="animate-spin" size={16} />
                <span>AI 生成中...</span>
              </>
            ) : (
              <>
                <Sparkles size={16} />
                <span>{result ? '换一批' : '一键生成文案'}</span>
              </>
            )}
          </button>

          {error && (
            <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-600 text-xs rounded-lg p-3">
              <AlertCircle size={14} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
        </section>

        {/* === 右侧：输出区 === */}
        <section className="bg-white rounded-xl p-6 border border-slate-200">
          {!result && !isPending ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 py-16">
              <Sparkles size={40} className="mb-3 opacity-40" />
              <div className="text-sm">点左侧"生成"按钮开始</div>
              <div className="text-xs mt-1">AI 会输出标题/Slogan/卖点/详情/朋友圈文案/SEO 关键词</div>
            </div>
          ) : isPending && !result ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 py-16">
              <RefreshCw className="animate-spin mb-3" size={32} />
              <div className="text-sm">AI 正在思考...通常 3-5 秒</div>
            </div>
          ) : result ? (
            <div className="space-y-4">
              <ResultRow
                label="📌 标题"
                content={result.title}
                copied={copiedKey === 'title'}
                onCopy={() => handleCopy(result.title, 'title')}
              />
              <ResultRow
                label="✨ Slogan"
                content={result.slogan}
                copied={copiedKey === 'slogan'}
                onCopy={() => handleCopy(result.slogan, 'slogan')}
              />

              {/* 卖点列表 */}
              <div>
                <div className="text-xs font-semibold text-slate-500 mb-1.5">🎯 卖点</div>
                <ul className="space-y-1.5">
                  {result.bulletPoints.map((p, i) => (
                    <li
                      key={i}
                      className="text-sm bg-slate-50 px-3 py-2 rounded-lg flex justify-between items-start gap-2"
                    >
                      <span className="flex-1">· {p}</span>
                      <button
                        onClick={() => handleCopy(p, `bullet-${i}`)}
                        className="text-slate-400 hover:text-purple-500 shrink-0"
                      >
                        {copiedKey === `bullet-${i}` ? <Check size={14} /> : <Copy size={14} />}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <ResultRow
                label="📝 详情"
                content={result.description}
                copied={copiedKey === 'desc'}
                onCopy={() => handleCopy(result.description, 'desc')}
                multiline
              />
              <ResultRow
                label="📢 朋友圈文案"
                content={result.marketingCopy}
                copied={copiedKey === 'marketing'}
                onCopy={() => handleCopy(result.marketingCopy, 'marketing')}
                multiline
              />

              {/* SEO 标签 */}
              <div>
                <div className="text-xs font-semibold text-slate-500 mb-1.5">🔍 SEO 关键词</div>
                <div className="flex flex-wrap gap-1.5">
                  {result.seoKeywords.map((k) => (
                    <span
                      key={k}
                      className="text-xs bg-purple-50 text-purple-700 px-2 py-1 rounded-full"
                    >
                      #{k}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ) : null}
        </section>
      </div>
    </div>
  );
}

function ResultRow({
  label,
  content,
  copied,
  onCopy,
  multiline = false,
}: {
  label: string;
  content: string;
  copied: boolean;
  onCopy: () => void;
  multiline?: boolean;
}) {
  return (
    <div>
      <div className="text-xs font-semibold text-slate-500 mb-1.5">{label}</div>
      <div
        className={`text-sm bg-slate-50 px-3 py-2 rounded-lg flex justify-between gap-2 ${
          multiline ? 'items-start' : 'items-center'
        }`}
      >
        <span className={`flex-1 ${multiline ? 'whitespace-pre-wrap leading-relaxed' : ''}`}>
          {content}
        </span>
        <button onClick={onCopy} className="text-slate-400 hover:text-purple-500 shrink-0">
          {copied ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
        </button>
      </div>
    </div>
  );
}
