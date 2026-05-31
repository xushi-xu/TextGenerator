// components/product/ProductGallery.tsx

'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';

interface ProductGalleryProps {
  images: string[];
  alt?: string;
}

const ProductGallery = ({ images = [], alt = '' }: ProductGalleryProps) => {
  const [current, setCurrent] = useState(0);
  const scrollerRef = useRef<HTMLDivElement>(null);

  const handleScroll = () => {
    const el = scrollerRef.current;
    if (!el) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    if (idx !== current) setCurrent(idx);
  };

  const goTo = (idx: number) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollTo({ left: idx * el.clientWidth, behavior: 'smooth' });
  };

  return (
    <div className="relative w-full bg-white">
      <div
        ref={scrollerRef}
        onScroll={handleScroll}
        className="flex w-full aspect-square overflow-x-auto snap-x snap-mandatory scrollbar-hide"
      >
        {images.map((src, idx) => (
          <div key={idx} className="relative w-full h-full flex-shrink-0 snap-center bg-gray-50">
            <Image
              src={src}
              alt={`${alt} - ${idx + 1}`}
              fill
              sizes="100vw"
              className="object-cover"
              priority={idx === 0}
            />
          </div>
        ))}
      </div>

      <div className="absolute bottom-3 right-3 bg-black/55 text-white text-xs px-2.5 py-0.5 rounded-full backdrop-blur">
        {current + 1} / {images.length}
      </div>

      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
        {images.map((_, idx) => (
          <button
            key={idx}
            onClick={() => goTo(idx)}
            className={`h-1.5 rounded-full transition-all ${
              idx === current ? 'bg-white w-5' : 'bg-white/50 w-1.5'
            }`}
            aria-label={`跳到第 ${idx + 1} 张`}
          />
        ))}
      </div>
    </div>
  );
};

export default ProductGallery;
