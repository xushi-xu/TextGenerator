// app/cart/loading.tsx

import Skeleton from '@/components/skeleton/Skeleton';
import SkeletonCartItem from '@/components/skeleton/SkeletonCartItem';

export default function CartLoading() {
  return (
    <main className="min-h-screen bg-gray-100 pb-28">
      <header className="sticky top-0 z-20 bg-white border-b border-gray-100">
        <div className="max-w-6xl mx-auto flex items-center justify-between px-3 py-3">
          <Skeleton variant="circle" className="w-9 h-9" />
          <Skeleton className="h-5 w-20" variant="text" />
          <Skeleton className="h-5 w-10" variant="text" />
        </div>
      </header>

      <Skeleton className="h-7 w-full !rounded-none" />

      <div className="max-w-6xl mx-auto px-3 py-3 space-y-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <SkeletonCartItem key={i} />
        ))}
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 p-3 flex items-center gap-3">
        <Skeleton variant="circle" className="w-[18px] h-[18px]" />
        <Skeleton className="h-3 w-12" variant="text" />
        <div className="flex-1" />
        <Skeleton className="h-12 w-28 !rounded-full" />
      </div>
    </main>
  );
}
