// components/public/PublicCopywriter.tsx
// 公开版 AI 文案生成器（前端营销风格）
// ----------------------------------------------------

'use client';

import { useEffect, useState, useTransition } from 'react';
import { Sparkles, Copy, RefreshCw, Check, AlertCircle, Wand2, Battery } from 'lucide-react';
import { generateProductCopyPublic, getMyRemaining } from '@/lib/actions/public-ai-actions';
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

export default function PublicCopywriter() {
  const [category, setCategory] = useState(EXAMPLES[0].category);
  const [audience, setAudience] = useState(EXAMPLES[0].audience);
  const [features, setFeatures] = useState(EXAMPLES[0].features);
  const [style, setStyle] = useState<CopyStyle>('planting');
  const [result, setResult] = useState<ProductCopy | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [isPending, startTransition] = useTransition();

  // 首次加载：拉取今日剩余次数
  useEffect(() => {
    getMyRemaining().then(setRemaining);
  }, []);

  const handleGenerate = () => {
    setError(null);
    startTransition(async () => {
      const r = await generateProductCopyPublic({
        productCategory: category,
        targetAudience: audience,
        keyFeatures: features.split(/[、,，]/).map((s) => s.trim()).filter(Boolean),
        style,
      });
      if (r.ok) {
        setResult(r.data);
        setRemaining(r.remaining);
        // 自动滚动到结果区
        setTimeout(() => {
          document.getElementById('result-area')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
      } else {
        setError(r.error);
        if (typeof r.remaining === 'number') setRemaining(r.remaining);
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
    <div className="max-w-4xl mx-auto px-4 sm:px-6">
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* === 输入区 === */}
        <section className="lg:col-span-2 bg-white rounded-2xl p-6 border border-purple-100 shadow-lg shadow-purple-100/40 space-y-4 lg:sticky lg:top-6 h-fit">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <Wand2 className="text-purple-500" size={18} />
              <h3 className="font-bold text-slate-900">输入商品信息</h3>
            </div>
            {/* 今日剩余次数（实时更新）*/}
            {remaining !== null && (
              <div
                className={`text-xs px-2 py-1 rounded-full flex items-center gap-1 font-medium ${
                  remaining === 0
                    ? 'bg-red-50 text-red-600'
                    : remaining <= 2
                    ? 'bg-orange-50 text-orange-600'
                    : 'bg-green-50 text-green-600'
                }`}
              >
                <Battery size={12} />
                今日剩 {remaining} 次
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-slate-700">
              商品品类 <span className="text-red-500">*</span>
            </label>
            <input
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="如：意式咖啡机"
              className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:border-purple-400 focus:ring-4 focus:ring-purple-50 outline-none transition-all"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-slate-700">目标人群</label>
            <input
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              placeholder="如：30 岁职场女性"
              className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:border-purple-400 focus:ring-4 focus:ring-purple-50 outline-none transition-all"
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
              className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:border-purple-400 focus:ring-4 focus:ring-purple-50 outline-none transition-all resize-none"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">文案风格</label>
            <div className="grid grid-cols-2 gap-2">
              {STYLES.map((s) => (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => setStyle(s.key)}
                  className={`p-2.5 rounded-xl text-sm border-2 transition-all text-left ${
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

          <button
            type="button"
            onClick={handleGenerate}
            disabled={isPending}
            className="w-full py-3.5 bg-gradient-to-r from-purple-500 via-pink-500 to-rose-500 hover:opacity-95 text-white font-bold rounded-xl shadow-lg shadow-purple-300/50 disabled:opacity-60 disabled:cursor-wait flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            {isPending ? (
              <>
                <RefreshCw className="animate-spin" size={16} />
                <span>AI 生成中... ({Math.floor(Math.random() * 3) + 3}s)</span>
              </>
            ) : (
              <>
                <Sparkles size={16} />
                <span>{result ? '重新生成' : '✨ 一键生成文案（免费）'}</span>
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

        {/* === 输出区 === */}
        <section id="result-area" className="lg:col-span-3 bg-white rounded-2xl p-6 border border-slate-200 shadow-lg shadow-slate-100/60">
          {!result && !isPending ? (
            <div className="h-full min-h-[400px] flex flex-col items-center justify-center text-slate-400 py-16">
              <div className="relative mb-3">
                <Sparkles size={48} className="text-purple-300" />
                <div className="absolute inset-0 bg-purple-300 blur-2xl opacity-30 -z-10" />
              </div>
              <div className="text-base font-medium text-slate-500">填好左侧信息，点生成开始</div>
              <div className="text-sm mt-2 text-slate-400">AI 会输出：标题 · Slogan · 5 个卖点 · 详情 · 朋友圈文案 · SEO 关键词</div>
              <div className="mt-6 grid grid-cols-3 gap-3 text-center">
                <div className="bg-slate-50 rounded-xl px-3 py-2">
                  <div className="text-xl font-black bg-gradient-to-br from-purple-500 to-pink-500 bg-clip-text text-transparent">3s</div>
                  <div className="text-[11px] text-slate-500">单次生成</div>
                </div>
                <div className="bg-slate-50 rounded-xl px-3 py-2">
                  <div className="text-xl font-black bg-gradient-to-br from-purple-500 to-pink-500 bg-clip-text text-transparent">6 件</div>
                  <div className="text-[11px] text-slate-500">输出物料</div>
                </div>
                <div className="bg-slate-50 rounded-xl px-3 py-2">
                  <div className="text-xl font-black bg-gradient-to-br from-purple-500 to-pink-500 bg-clip-text text-transparent">¥0</div>
                  <div className="text-[11px] text-slate-500">永久免费</div>
                </div>
              </div>
            </div>
          ) : isPending && !result ? (
            <div className="h-full min-h-[400px] flex flex-col items-center justify-center text-slate-400 py-16">
              <RefreshCw className="animate-spin mb-3 text-purple-500" size={36} />
              <div className="text-base font-medium text-slate-600">AI 正在为你思考...</div>
              <div className="text-sm mt-1.5 text-slate-400">通常 3-5 秒</div>
            </div>
          ) : result ? (
            <div className="space-y-4">
              <ResultRow label="📌 商品标题" content={result.title} copied={copiedKey === 'title'} onCopy={() => handleCopy(result.title, 'title')} />
              <ResultRow label="✨ Slogan" content={result.slogan} copied={copiedKey === 'slogan'} onCopy={() => handleCopy(result.slogan, 'slogan')} />

              <div>
                <div className="text-xs font-semibold text-slate-500 mb-1.5">🎯 核心卖点</div>
                <ul className="space-y-1.5">
                  {result.bulletPoints.map((p, i) => (
                    <li key={i} className="text-sm bg-slate-50 px-3 py-2 rounded-lg flex justify-between items-start gap-2">
                      <span className="flex-1">· {p}</span>
                      <button onClick={() => handleCopy(p, `bullet-${i}`)} className="text-slate-400 hover:text-purple-500 shrink-0">
                        {copiedKey === `bullet-${i}` ? <Check size={14} /> : <Copy size={14} />}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <ResultRow label="📝 商品详情" content={result.description} copied={copiedKey === 'desc'} onCopy={() => handleCopy(result.description, 'desc')} multiline />
              <ResultRow label="📢 朋友圈/小红书文案" content={result.marketingCopy} copied={copiedKey === 'marketing'} onCopy={() => handleCopy(result.marketingCopy, 'marketing')} multiline />

              <div>
                <div className="text-xs font-semibold text-slate-500 mb-1.5">🔍 SEO 关键词</div>
                <div className="flex flex-wrap gap-1.5">
                  {result.seoKeywords.map((k) => (
                    <span key={k} className="text-xs bg-purple-50 text-purple-700 px-2.5 py-1 rounded-full">#{k}</span>
                  ))}
                </div>
              </div>

              <button
                onClick={handleGenerate}
                disabled={isPending}
                className="w-full py-2.5 mt-3 border-2 border-dashed border-purple-200 text-purple-500 rounded-xl text-sm hover:border-purple-400 hover:bg-purple-50 transition-colors disabled:opacity-50"
              >
                {isPending ? '生成中...' : '🎲 不满意？换一批'}
              </button>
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
      <div className={`text-sm bg-slate-50 px-3 py-2 rounded-lg flex justify-between gap-2 ${multiline ? 'items-start' : 'items-center'}`}>
        <span className={`flex-1 ${multiline ? 'whitespace-pre-wrap leading-relaxed' : ''}`}>{content}</span>
        <button onClick={onCopy} className="text-slate-400 hover:text-purple-500 shrink-0">
          {copied ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
        </button>
      </div>
    </div>
  );
}
