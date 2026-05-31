// components/skeleton/SkeletonCartItem.tsx

import Skeleton from './Skeleton';

const SkeletonCartItem = () => {
  return (
    <div className="bg-white rounded-2xl p-3 sm:p-4 flex items-start gap-3">
      <div className="pt-12 sm:pt-14">
        <Skeleton variant="circle" className="w-[18px] h-[18px]" />
      </div>
      <Skeleton className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 !rounded-xl" />
      <div className="flex-1 min-w-0 flex flex-col gap-2">
        <Skeleton className="h-4 w-full" variant="text" />
        <Skeleton className="h-4 w-2/3" variant="text" />
        <Skeleton className="h-3 w-16" variant="text" />
        <div className="flex items-end justify-between mt-1">
          <Skeleton className="h-6 w-16" variant="text" />
          <Skeleton className="h-7 w-24 !rounded-full" />
        </div>
      </div>
    </div>
  );
};

export default SkeletonCartItem;
