// app/product/[id]/page.tsx
// 商品详情页 - Server Component

import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getProduct } from '@/lib/db';
import ProductGallery from '@/components/product/ProductGallery';
import PriceCard from '@/components/product/PriceCard';
import ServiceTags from '@/components/product/ServiceTags';
import RecentPurchaseTicker from '@/components/product/RecentPurchaseTicker';
import SpecSelector from '@/components/product/SpecSelector';
import ReviewsPreview from '@/components/product/ReviewsPreview';
import SpecTable from '@/components/product/SpecTable';
import BuyBar from '@/components/product/BuyBar';
import DetailHeader from '@/components/product/DetailHeader';
import RelatedProducts from '@/components/product/RelatedProducts';

interface ProductDetailPageProps {
  params: { id: string };
}

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const product = await getProduct(params.id);
  if (!product) notFound();

  return (
    <main className="min-h-screen bg-gray-100 pb-24">
      <DetailHeader />
      <ProductGallery images={product.images} alt={product.name} />

      <div className="px-3 -mt-3 relative z-10 space-y-3">
        <PriceCard product={product} />
        <ServiceTags />
        <RecentPurchaseTicker stock={product.stock} />
        <SpecSelector label="颜色" options={product.colors} />
        <ReviewsPreview
          reviews={product.reviews}
          rating={product.rating}
          totalCount={product.salesCount}
        />
        <SpecTable specs={product.specs} />

        {/* 「猜你喜欢」由 React Query 客户端拉取 + 缓存 */}
        <RelatedProducts categoryId={product.categoryId} excludeId={product.id} />

        <div className="bg-white rounded-2xl p-4 space-y-2">
          <h3 className="text-base font-bold text-gray-900">商品详情</h3>
          <p className="text-sm text-gray-600 leading-relaxed">
            {product.description}
            。本产品采用旗舰级配置，提供卓越的性能与稳定可靠的体验。
            适用于商务办公、家庭娱乐与专业创作等多种场景，是您的明智之选。
          </p>
          <div className="text-center text-xs text-gray-400 py-4">
            — 详情图占位 · 真实项目放运营长图 —
          </div>
        </div>
      </div>

      <BuyBar product={product} />
    </main>
  );
}

export async function generateMetadata({ params }: ProductDetailPageProps): Promise<Metadata> {
  const product = await getProduct(params.id);

  if (!product) {
    return { title: '商品不存在 - 商场 H5' };
  }

  return {
    title: `${product.name} - 商场 H5`,
    description: product.description,
    openGraph: {
      title: product.name,
      description: product.description,
      images: [product.image],
    },
  };
}
