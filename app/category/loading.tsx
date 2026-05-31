// app/category/loading.tsx

import Skeleton from '@/components/skeleton/Skeleton';
import SkeletonProductCard from '@/components/skeleton/SkeletonProductCard';

export default function CategoryLoading() {
  return (
    <main className="min-h-screen pb-20 bg-gray-100">
      <header className="sticky top-0 z-30 bg-white border-b border-gray-100">
        <div className="px-4 py-3 text-center">
          <Skeleton className="h-5 w-20 mx-auto" variant="text" />
        </div>
      </header>

      <div className="flex max-w-6xl mx-auto">
        <aside className="w-20 sm:w-24 shrink-0 bg-gray-50 min-h-[calc(100vh-100px)] py-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex flex-col items-center gap-2 py-3">
              <Skeleton variant="circle" className="w-7 h-7" />
              <Skeleton className="h-3 w-10" variant="text" />
            </div>
          ))}
        </aside>

        <section className="flex-1 p-3 sm:p-4 min-w-0 space-y-3">
          <Skeleton className="h-9 w-full !rounded-xl" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonProductCard key={i} />
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
