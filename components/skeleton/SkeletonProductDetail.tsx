// components/skeleton/SkeletonProductDetail.tsx

import Skeleton from './Skeleton';

const SkeletonProductDetail = () => {
  return (
    <main className="min-h-screen bg-gray-100 pb-24">
      <Skeleton className="w-full aspect-square !rounded-none" />

      <div className="px-3 -mt-3 relative z-10 space-y-3">
        <div className="bg-white rounded-2xl p-4 space-y-3 shadow-sm">
          <Skeleton className="h-9 w-32" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-5 w-full" variant="text" />
          <Skeleton className="h-5 w-3/4" variant="text" />
        </div>

        <div className="bg-white rounded-2xl p-4 grid grid-cols-4 gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex flex-col items-center gap-1.5">
              <Skeleton variant="circle" className="w-8 h-8" />
              <Skeleton className="h-3 w-12" variant="text" />
              <Skeleton className="h-2 w-10" variant="text" />
            </div>
          ))}
        </div>

        <Skeleton className="h-9 w-full" />

        <div className="bg-white rounded-2xl p-4 space-y-3">
          <Skeleton className="h-4 w-24" variant="text" />
          <div className="flex gap-2">
            <Skeleton className="h-9 w-20" />
            <Skeleton className="h-9 w-20" />
            <Skeleton className="h-9 w-20" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 space-y-3">
          <Skeleton className="h-5 w-32" variant="text" />
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <div className="flex items-center gap-2">
                <Skeleton variant="circle" className="w-7 h-7" />
                <Skeleton className="h-3 w-24" variant="text" />
              </div>
              <Skeleton className="h-3 w-full" variant="text" />
              <Skeleton className="h-3 w-4/5" variant="text" />
            </div>
          ))}
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 p-2.5 flex gap-2">
        <Skeleton variant="circle" className="w-10 h-10" />
        <Skeleton variant="circle" className="w-10 h-10" />
        <Skeleton className="h-12 flex-1 !rounded-full" />
      </div>
    </main>
  );
};

export default SkeletonProductDetail;
