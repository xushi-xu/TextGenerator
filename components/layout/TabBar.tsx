// components/layout/TabBar.tsx

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, type ComponentType } from 'react';
import { Home, LayoutGrid, ShoppingBag, User, type LucideProps } from 'lucide-react';
import useCartStore from '@/stores/useCartStore';
import { useFlyToCart } from '@/components/animation/FlyToCartProvider';

interface TabConfig {
  href: string;
  icon: ComponentType<LucideProps>;
  label: string;
  isCart?: boolean;
}

const TABS: TabConfig[] = [
  { href: '/', icon: Home, label: '首页' },
  { href: '/category', icon: LayoutGrid, label: '分类' },
  { href: '/cart', icon: ShoppingBag, label: '购物车', isCart: true },
  { href: '/me', icon: User, label: '我的' },
];

// 仅在前台浏览页显示，后台 /admin 不显示
const VISIBLE_PATHS = ['/', '/category', '/me'];

const TabBar = () => {
  const pathname = usePathname();
  const items = useCartStore((s) => s.items);
  const { setTarget } = useFlyToCart();
  const cartIconRef = useRef<HTMLSpanElement>(null);

  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    if (VISIBLE_PATHS.includes(pathname)) {
      setTarget(cartIconRef.current);
    }
    return () => setTarget(null);
  }, [pathname, setTarget]);

  if (!VISIBLE_PATHS.includes(pathname)) return null;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-gray-100 pb-safe">
      <div className="max-w-6xl mx-auto grid grid-cols-4">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = pathname === tab.href;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className="relative flex flex-col items-center justify-center py-2 gap-0.5 group"
            >
              <span
                ref={tab.isCart ? cartIconRef : null}
                className={`relative inline-flex transition-transform group-active:scale-90 ${
                  isActive ? 'text-red-500' : 'text-gray-500'
                }`}
              >
                <Icon
                  size={22}
                  strokeWidth={isActive ? 2.5 : 2}
                  className={isActive ? 'fill-red-50' : ''}
                />
                {tab.isCart && totalCount > 0 && (
                  <span className="absolute -top-1 -right-2 bg-red-500 text-white text-[10px] font-bold rounded-full min-w-[16px] h-4 flex items-center justify-center px-1 shadow">
                    {totalCount > 99 ? '99+' : totalCount}
                  </span>
                )}
              </span>
              <span
                className={`text-[10px] sm:text-xs transition-colors ${
                  isActive ? 'text-red-500 font-semibold' : 'text-gray-500'
                }`}
              >
                {tab.label}
              </span>
              {isActive && (
                <div className="absolute top-1.5 left-1/2 -translate-x-1/2 w-1 h-1 bg-red-500 rounded-full" />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default TabBar;
