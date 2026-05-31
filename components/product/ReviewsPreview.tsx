// components/product/ReviewsPreview.tsx

import { Star, ChevronRight } from 'lucide-react';
import type { ReviewItem } from '@/types';

interface ReviewsPreviewProps {
  reviews: ReviewItem[];
  rating: number;
  totalCount?: number;
}

const ReviewsPreview = ({ reviews = [], rating, totalCount }: ReviewsPreviewProps) => {
  if (!reviews || reviews.length === 0) return null;

  return (
    <div className="bg-white rounded-2xl p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-baseline gap-2">
          <h3 className="text-base font-bold text-gray-900">商品评价</h3>
          <span className="text-xs text-gray-500">
            <Star size={12} className="inline fill-yellow-400 text-yellow-400 mr-0.5" />
            {rating} · 共 {totalCount?.toLocaleString()} 条
          </span>
        </div>
        <button className="flex items-center text-sm text-gray-500 hover:text-red-500">
          全部 <ChevronRight size={16} />
        </button>
      </div>

      <div className="divide-y divide-gray-100">
        {reviews.slice(0, 3).map((review, idx) => (
          <div key={idx} className="py-3 first:pt-0 last:pb-0 space-y-1.5">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-rose-400 to-orange-400 text-white text-xs font-bold flex items-center justify-center shrink-0">
                {review.user.charAt(0)}
              </div>
              <span className="text-sm text-gray-700 font-medium">{review.user}</span>
              <div className="flex">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={12}
                    className={i < review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'}
                  />
                ))}
              </div>
              <span className="ml-auto text-xs text-gray-400">{review.date}</span>
            </div>
            <p className="text-sm text-gray-700 leading-relaxed pl-9">{review.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ReviewsPreview;
