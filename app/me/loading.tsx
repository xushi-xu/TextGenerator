// app/me/loading.tsx

import Skeleton from '@/components/skeleton/Skeleton';

export default function MeLoading() {
  return (
    <main className="min-h-screen pb-20 bg-gray-100">
      <header className="bg-gradient-to-br from-rose-500 via-red-500 to-orange-500 pt-6 pb-16 px-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-white/30 animate-pulse" />
          <div className="flex-1 space-y-2">
            <div className="h-5 w-32 bg-white/30 rounded animate-pulse" />
            <div className="h-3 w-48 bg-white/20 rounded animate-pulse" />
          </div>
        </div>
      </header>

      <section className="relative z-10 -mt-10 mx-3 bg-white rounded-2xl shadow-md p-3 grid grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex flex-col items-center gap-1 py-1">
            <Skeleton className="h-5 w-10" variant="text" />
            <Skeleton className="h-3 w-12" variant="text" />
          </div>
        ))}
      </section>

      <div className="px-3 mt-3 space-y-3">
        <section className="bg-white rounded-2xl p-4 space-y-3">
          <Skeleton className="h-5 w-24" variant="text" />
          <div className="grid grid-cols-4 gap-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex flex-col items-center gap-2 py-2">
                <Skeleton variant="circle" className="w-6 h-6" />
                <Skeleton className="h-3 w-12" variant="text" />
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white rounded-2xl divide-y divide-gray-100">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="p-4 flex items-center gap-3">
              <Skeleton variant="circle" className="w-9 h-9" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-4 w-24" variant="text" />
                <Skeleton className="h-3 w-32" variant="text" />
              </div>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}
