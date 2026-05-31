// app/payment/[orderId]/loading.tsx

import Skeleton from '@/components/skeleton/Skeleton';

export default function PaymentLoading() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-blue-50 to-gray-100">
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-gray-100">
        <div className="max-w-6xl mx-auto flex items-center px-3 py-3 gap-3">
          <Skeleton variant="circle" className="w-9 h-9" />
          <Skeleton className="h-5 w-32 mx-auto" variant="text" />
          <span className="w-9" />
        </div>
      </header>

      <div className="max-w-md mx-auto px-4 py-6 space-y-4">
        <section className="bg-white rounded-2xl p-5 text-center space-y-3">
          <Skeleton className="h-3 w-16 mx-auto" variant="text" />
          <Skeleton className="h-5 w-32 mx-auto" variant="text" />
          <Skeleton className="h-12 w-44 mx-auto" />
          <Skeleton className="h-3 w-48 mx-auto" variant="text" />
        </section>

        <section className="bg-white rounded-2xl p-5 flex flex-col items-center gap-3">
          <Skeleton className="w-52 h-52 !rounded-xl" />
          <Skeleton className="h-4 w-40" variant="text" />
          <Skeleton className="h-3 w-32" variant="text" />
        </section>
      </div>
    </main>
  );
}
