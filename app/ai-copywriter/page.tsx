// app/ai-copywriter/page.tsx
// 独立的 AI 文案生成器产品页 - 完全公开，可分享
// ----------------------------------------------------
// URL: /ai-copywriter
// 部署后访问：https://你的域名/ai-copywriter
// ----------------------------------------------------

import Link from 'next/link';
import { Sparkles, Zap, Target, ChevronDown } from 'lucide-react';
import PublicCopywriter from '@/components/public/PublicCopywriter';

export const metadata = {
  title: 'AI 文案生成器 - 3 秒生成种草级商品文案 | 免费',
  description: '小红书博主 / 电商商家专用的 AI 文案神器。输入商品信息，3 秒输出标题、Slogan、卖点、朋友圈文案、SEO 关键词。基于 DeepSeek，完全免费试用。',
  keywords: ['AI 文案', '商品文案生成', '小红书文案', '电商文案', 'AI 营销'],
  openGraph: {
    title: 'AI 文案生成器 - 3 秒生成种草级商品文案',
    description: '输入商品信息 → AI 自动写标题/卖点/朋友圈文案。免费试用。',
    type: 'website',
  },
};

export default function AICopywriterLandingPage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-pink-50">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-lg border-b border-slate-200/60">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <Link href="/ai-copywriter" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-md shadow-purple-200">
              <Sparkles size={16} className="text-white" />
            </div>
            <div className="font-black text-slate-900">
              文案<span className="bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">侠</span>
            </div>
          </Link>
          <a
            href="#try"
            className="text-sm px-4 py-1.5 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full font-semibold shadow-md hover:opacity-90"
          >
            免费试用
          </a>
        </div>
      </header>

      {/* Hero */}
      <section className="relative pt-12 sm:pt-20 pb-16 px-4 text-center overflow-hidden">
        {/* 装饰光晕 */}
        <div className="absolute top-10 left-1/2 -translate-x-1/2 w-96 h-96 bg-purple-300/30 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-20 right-1/4 w-64 h-64 bg-pink-300/30 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-1.5 bg-white/80 backdrop-blur border border-purple-200 px-3 py-1 rounded-full text-xs font-semibold text-purple-700 mb-6 shadow-sm">
            <Sparkles size={12} />
            <span>基于 DeepSeek · 中文电商场景深度优化</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black text-slate-900 leading-tight tracking-tight">
            3 秒生成
            <br />
            <span className="bg-gradient-to-r from-purple-500 via-pink-500 to-rose-500 bg-clip-text text-transparent">
              种草级商品文案
            </span>
          </h1>

          <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto">
            告别"对着屏幕想文案"。输入商品 + 选风格 → AI 自动写好
            <strong className="text-slate-900">标题 / Slogan / 5 个卖点 / 详情 / 朋友圈文案 / SEO 关键词</strong>。
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href="#try"
              className="w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-purple-500 via-pink-500 to-rose-500 text-white font-bold rounded-full shadow-lg shadow-purple-300/50 hover:opacity-95 hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2"
            >
              <Sparkles size={18} />
              立即免费试用
            </a>
            <a
              href="#features"
              className="text-sm text-slate-600 hover:text-purple-600 font-medium flex items-center gap-1"
            >
              看看怎么用 <ChevronDown size={14} />
            </a>
          </div>

          {/* 社会证据 */}
          <div className="mt-10 flex items-center justify-center gap-6 text-xs text-slate-500">
            <div className="flex items-center gap-1">
              <span className="text-base">⚡</span>
              <span>平均 3.2 秒生成</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-base">📊</span>
              <span>6 类物料 1 次出</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-base">🎯</span>
              <span>4 种风格自由切换</span>
            </div>
          </div>
        </div>
      </section>

      {/* 工具区 */}
      <section id="try" className="pb-16 px-4">
        <PublicCopywriter />
      </section>

      {/* 特性 */}
      <section id="features" className="py-20 px-4 bg-white border-t border-slate-200">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-black text-center text-slate-900 mb-3">
            为什么用它？
          </h2>
          <p className="text-center text-slate-500 mb-12 max-w-xl mx-auto">
            我们的 AI 学过 1000+ 条小红书爆款文案，专为中文电商场景调优。
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <FeatureCard
              icon={<Zap className="text-purple-500" size={24} />}
              title="3 秒出全套"
              desc="标题、卖点、详情、朋友圈文案、SEO 关键词，一次生成 6 类物料。"
            />
            <FeatureCard
              icon={<Target className="text-pink-500" size={24} />}
              title="风格精准"
              desc="种草风、专业风、性价比、紧迫风，4 种语气一键切换，不再千篇一律。"
            />
            <FeatureCard
              icon={<Sparkles className="text-rose-500" size={24} />}
              title="懂电商"
              desc="自动规避极限词、空洞形容词。卖点遵循「功能→利益→场景」三段式。"
            />
          </div>
        </div>
      </section>

      {/* 适用场景 */}
      <section className="py-20 px-4 bg-gradient-to-br from-purple-50 via-pink-50 to-rose-50">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-black text-center text-slate-900 mb-12">
            谁在用？
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { emoji: '🌸', label: '小红书博主', desc: '私域带货，文案直接挂橱窗' },
              { emoji: '🎥', label: '抖音橱窗主', desc: '短视频脚本 + 商品挂车文案' },
              { emoji: '🛍️', label: '电商运营', desc: '淘宝/拼多多商品标题 + 详情页文案' },
              { emoji: '💼', label: '私域销售', desc: '朋友圈营销文案，发圈不发愁' },
            ].map((s) => (
              <div key={s.label} className="bg-white rounded-2xl p-5 flex items-center gap-4 border border-slate-200 shadow-sm">
                <div className="text-4xl">{s.emoji}</div>
                <div>
                  <div className="font-bold text-slate-900">{s.label}</div>
                  <div className="text-sm text-slate-500 mt-0.5">{s.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 底部 CTA */}
      <section className="py-16 px-4 bg-gradient-to-r from-purple-600 via-pink-600 to-rose-600 text-white text-center">
        <h2 className="text-3xl sm:text-4xl font-black">
          现在开始，3 秒看到文案
        </h2>
        <p className="mt-3 text-white/85">无需注册 · 永久免费试用</p>
        <a
          href="#try"
          className="inline-block mt-8 px-10 py-4 bg-white text-purple-600 font-bold rounded-full shadow-2xl hover:scale-105 active:scale-95 transition-all"
        >
          ✨ 立刻试一下
        </a>
      </section>

      <footer className="bg-slate-900 text-slate-400 text-xs py-8 px-4 text-center">
        <div className="max-w-4xl mx-auto space-y-2">
          <div className="text-slate-300 font-semibold">文案侠 · AI 文案生成器</div>
          <div>Powered by DeepSeek · Built with Next.js</div>
          <div className="opacity-60">© 2026 · MVP 测试版</div>
        </div>
      </footer>
    </main>
  );
}

function FeatureCard({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200 hover:border-purple-200 hover:shadow-lg hover:shadow-purple-100/40 transition-all">
      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-50 to-pink-50 flex items-center justify-center mb-4">
        {icon}
      </div>
      <h3 className="font-bold text-slate-900 mb-2">{title}</h3>
      <p className="text-sm text-slate-600 leading-relaxed">{desc}</p>
    </div>
  );
}
