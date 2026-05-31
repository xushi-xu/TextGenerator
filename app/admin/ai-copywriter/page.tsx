// app/admin/ai-copywriter/page.tsx
// AI 文案生成器演示页

import ProductCopyGenerator from '@/components/admin/ProductCopyGenerator';

export const metadata = {
  title: 'AI 文案生成 - 管理后台',
};

export default function AICopywriterPage() {
  return <ProductCopyGenerator />;
}
