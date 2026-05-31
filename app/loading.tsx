// app/loading.tsx
// 全局根 loading（首页路由也用这个）

import Skeleton from '@/components/skeleton/Skeleton';
import SkeletonProductCard from '@/components/skeleton/SkeletonProductCard';

export default function HomeLoading() {
  return (
    <main className="min-h-screen pb-20">
      <header className="sticky top-0 z-30 bg-white border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
          <Skeleton className="h-7 w-16" />
          <Skeleton className="h-10 flex-1 !rounded-full" />
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-4 sm:py-6 space-y-5 sm:space-y-6">
        <Skeleton className="w-full h-28 !rounded-2xl" />

        <div className="bg-white rounded-3xl p-4 sm:p-5 border border-gray-100">
          <Skeleton className="h-4 w-20 mb-4" variant="text" />
          <div className="grid grid-cols-6 gap-2 sm:gap-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex flex-col items-center gap-1.5">
                <Skeleton variant="circle" className="w-12 h-12 sm:w-14 sm:h-14" />
                <Skeleton className="h-3 w-8" variant="text" />
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <Skeleton className="h-5 w-24" variant="text" />
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <SkeletonProductCard key={i} />
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
