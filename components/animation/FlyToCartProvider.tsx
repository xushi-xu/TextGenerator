// components/animation/FlyToCartProvider.tsx
// 全局飞入购物车 Provider - 完整类型化 Context

'use client';

import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { Plus } from 'lucide-react';

interface FlyContextValue {
  setTarget: (el: HTMLElement | null) => void;
  fly: (fromEl: HTMLElement | null, image?: string) => void;
}

interface Ball {
  id: number;
  fromX: number;
  fromY: number;
  dx: number;
  dy: number;
  image?: string;
}

const FlyContext = createContext<FlyContextValue | null>(null);

export function FlyToCartProvider({ children }: { children: ReactNode }) {
  const targetRef = useRef<HTMLElement | null>(null);
  const [balls, setBalls] = useState<Ball[]>([]);

  const setTarget = useCallback((el: HTMLElement | null) => {
    targetRef.current = el;
  }, []);

  const fly = useCallback((fromEl: HTMLElement | null, image?: string) => {
    if (!fromEl) return;

    const fromRect = fromEl.getBoundingClientRect();
    const fromX = fromRect.left + fromRect.width / 2;
    const fromY = fromRect.top + fromRect.height / 2;

    let toX: number, toY: number;
    const target = targetRef.current;
    if (target && document.body.contains(target)) {
      const toRect = target.getBoundingClientRect();
      toX = toRect.left + toRect.width / 2;
      toY = toRect.top + toRect.height / 2;
    } else {
      toX = window.innerWidth - 60;
      toY = window.innerHeight - 60;
    }

    const id = Date.now() + Math.random();
    setBalls((prev) => [...prev, { id, fromX, fromY, dx: toX - fromX, dy: toY - fromY, image }]);

    setTimeout(() => {
      setBalls((prev) => prev.filter((b) => b.id !== id));
      if (target && document.body.contains(target)) {
        target.classList.remove('animate-cart-bounce');
        void target.offsetWidth;
        target.classList.add('animate-cart-bounce');
      }
    }, 700);
  }, []);

  return (
    <FlyContext.Provider value={{ setTarget, fly }}>
      {children}

      {balls.map((b) => (
        <div
          key={b.id}
          className="fly-ball-outer"
          style={
            {
              left: b.fromX - 20,
              top: b.fromY - 20,
              '--dx': `${b.dx}px`,
              '--dy': `${b.dy}px`,
            } as CSSProperties
          }
        >
          <div className="fly-ball-inner">
            {b.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={b.image} alt="" className="w-full h-full object-cover" />
            ) : (
              <Plus size={20} className="text-white" strokeWidth={3} />
            )}
          </div>
        </div>
      ))}
    </FlyContext.Provider>
  );
}

export const useFlyToCart = (): FlyContextValue => {
  const ctx = useContext(FlyContext);
  if (!ctx) {
    return { setTarget: () => {}, fly: () => {} };
  }
  return ctx;
};
