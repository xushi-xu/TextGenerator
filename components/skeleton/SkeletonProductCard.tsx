// components/skeleton/SkeletonProductCard.tsx

import Skeleton from './Skeleton';

const SkeletonProductCard = () => {
  return (
    <div className="flex flex-col bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm">
      <Skeleton className="w-full aspect-square !rounded-none" />
      <div className="flex flex-col p-3 sm:p-4 gap-2">
        <Skeleton className="h-4 w-full" variant="text" />
        <Skeleton className="h-4 w-2/3" variant="text" />
        <Skeleton className="h-3 w-1/2" variant="text" />
        <div className="flex items-end justify-between mt-1">
          <Skeleton className="h-7 w-16" variant="text" />
          <Skeleton variant="circle" className="w-10 h-10" />
        </div>
      </div>
    </div>
  );
};

export default SkeletonProductCard;
