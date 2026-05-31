// app/me/orders/loading.tsx
// 订单列表骨架

import Skeleton from '@/components/skeleton/Skeleton';

export default function OrdersLoading() {
  return (
    <main className="min-h-screen bg-gray-100">
      <header className="sticky top-0 z-20 bg-white border-b border-gray-100">
        <div className="max-w-6xl mx-auto flex items-center px-3 py-3 gap-3">
          <Skeleton variant="circle" className="w-9 h-9" />
          <Skeleton className="h-5 w-20 mx-auto" variant="text" />
          <span className="w-9" />
        </div>
        <div className="flex gap-2 px-3 py-2 border-t border-gray-50">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-7 w-16 !rounded-full" />
          ))}
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-3 py-3 space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-white rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <Skeleton className="h-3 w-32" variant="text" />
              <Skeleton className="h-5 w-12 !rounded" />
            </div>
            <div className="flex gap-2">
              {Array.from({ length: 3 }).map((_, j) => (
                <Skeleton key={j} className="w-14 h-14 sm:w-16 sm:h-16 !rounded-lg" />
              ))}
            </div>
            <div className="flex justify-between pt-3 border-t border-gray-100">
              <Skeleton className="h-3 w-24" variant="text" />
              <Skeleton className="h-6 w-20" variant="text" />
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
