// app/page.tsx
// 首页（Server Component）

import { getAllCategories, getAllProducts, getFlashSaleProducts } from '@/lib/db';
import HomeClient from '@/components/home/HomeClient';

const PAGE_SIZE = 8;

interface HomePageProps {
  searchParams: { q?: string; cat?: string };
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const filters = {
    keyword: searchParams.q || '',
    category: searchParams.cat || 'all',
  };

  const [pageResult, categories, flashSaleProducts] = await Promise.all([
    getAllProducts({ ...filters, page: 1, pageSize: PAGE_SIZE }),
    getAllCategories(),
    getFlashSaleProducts(),
  ]);

  return (
    <HomeClient
      initialProducts={pageResult.data}
      initialHasMore={pageResult.hasMore}
      initialCategories={categories}
      flashSaleProducts={flashSaleProducts}
    />
  );
}
