// components/Hero.tsx

import { Sparkles, ChevronRight } from 'lucide-react';

const Hero = () => {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-rose-500 via-red-500 to-orange-500 p-4 sm:p-5 text-white shadow-lg shadow-red-200">
      <div className="absolute -top-8 -right-8 w-32 h-32 bg-yellow-300/30 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-pink-300/30 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="inline-flex items-center gap-1 bg-white/20 backdrop-blur px-2 py-0.5 rounded-full text-[10px] sm:text-xs font-medium mb-1.5">
            <Sparkles size={10} />
            <span>限时大促 · 8 折起</span>
          </div>
          <h2 className="text-lg sm:text-2xl font-bold leading-tight truncate">
            春季焕新 · 爆款直降
            <span className="text-yellow-200"> ¥2000</span>
          </h2>
          <p className="text-[11px] sm:text-sm text-white/90 mt-0.5">
            全场包邮 · 正品保障 · 7 天无理由
          </p>
        </div>

        <button className="flex-shrink-0 flex items-center gap-1 bg-white/95 hover:bg-white text-red-500 font-bold pl-3 pr-2 py-2 rounded-full shadow-md transition-colors">
          <div className="text-left leading-tight">
            <div className="text-[9px] sm:text-[10px] font-medium text-red-400">无门槛券</div>
            <div className="text-base sm:text-lg font-black">¥100</div>
          </div>
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
};

export default Hero;
