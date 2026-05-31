// components/product/DetailHeader.tsx

'use client';

import { useRouter } from 'next/navigation';
import { ArrowLeft, Share2 } from 'lucide-react';

const DetailHeader = () => {
  const router = useRouter();

  return (
    <header className="fixed top-0 left-0 right-0 z-30 px-3 py-2.5 flex items-center justify-between pointer-events-none">
      <button
        onClick={() => router.back()}
        className="pointer-events-auto w-9 h-9 rounded-full bg-black/40 backdrop-blur text-white flex items-center justify-center hover:bg-black/60 transition-colors"
        aria-label="返回"
      >
        <ArrowLeft size={18} />
      </button>
      <button
        className="pointer-events-auto w-9 h-9 rounded-full bg-black/40 backdrop-blur text-white flex items-center justify-center hover:bg-black/60 transition-colors"
        aria-label="分享"
      >
        <Share2 size={16} />
      </button>
    </header>
  );
};

export default DetailHeader;
