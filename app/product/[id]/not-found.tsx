// app/product/[id]/not-found.tsx

import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-gray-500 gap-3 px-4">
      <div className="text-6xl">😢</div>
      <div className="text-base font-medium">没找到这件商品</div>
      <div className="text-sm text-gray-400">商品可能已下架或链接有误</div>
      <Link
        href="/"
        className="mt-3 px-5 py-2 bg-gradient-to-r from-red-500 to-orange-500 text-white rounded-full text-sm font-semibold shadow-md"
      >
        返回首页逛逛
      </Link>
    </div>
  );
}
