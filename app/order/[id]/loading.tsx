// app/order/[id]/loading.tsx

import Skeleton from '@/components/skeleton/Skeleton';

export default function OrderLoading() {
  return (
    <main className="min-h-screen bg-gray-100">
      <div className="bg-gradient-to-br from-emerald-500 via-green-500 to-teal-500 px-4 pt-8 pb-12 text-center">
        <div className="w-14 h-14 rounded-full bg-white/30 animate-pulse mx-auto mb-2" />
        <div className="h-6 w-40 bg-white/30 rounded mx-auto animate-pulse" />
      </div>

      <div className="max-w-6xl mx-auto px-3 -mt-6 space-y-3">
        <section className="bg-white rounded-2xl p-4 space-y-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-4 w-full" variant="text" />
          ))}
        </section>
        <section className="bg-white rounded-2xl p-4 space-y-2">
          <Skeleton className="h-4 w-24 mb-1" variant="text" />
          <Skeleton className="h-4 w-2/3" variant="text" />
          <Skeleton className="h-4 w-full" variant="text" />
        </section>
        <section className="bg-white rounded-2xl p-4 space-y-3">
          <Skeleton className="h-5 w-32" variant="text" />
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="flex gap-3">
              <Skeleton className="w-16 h-16 !rounded-lg shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-full" variant="text" />
                <Skeleton className="h-4 w-1/2" variant="text" />
              </div>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}
