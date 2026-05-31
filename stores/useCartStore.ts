// stores/useCartStore.ts
// 购物车 Store - Zustand 完整 TypeScript 写法
// ----------------------------------------------------
// Zustand v4 的标准 TS 写法：
//   create<State>()(...)  ← 注意外面的双括号，是「currying」
// 这种写法保留了中间件（persist）的类型推导能力
// ----------------------------------------------------

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { CartItem, Product } from '@/types';

interface CartState {
  // 状态
  items: CartItem[];

  // 基础操作
  addItem: (product: Product) => void;
  decreaseItem: (productId: number) => void;
  removeItem: (productId: number) => void;
  clearCart: () => void;

  // 选中相关
  toggleSelect: (productId: number) => void;
  toggleSelectAll: (value: boolean) => void;
  removeSelected: () => void;

  // 派生数据 getters
  getTotalCount: () => number;
  getSelectedCount: () => number;
  getSelectedPrice: () => number;
  isAllSelected: () => boolean;
}

const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (product) =>
        set((state) => {
          const existingItem = state.items.find((item) => item.id === product.id);
          if (existingItem) {
            return {
              items: state.items.map((item) =>
                item.id === product.id
                  ? { ...item, quantity: item.quantity + 1 }
                  : item
              ),
            };
          }
          return {
            items: [...state.items, { ...product, quantity: 1, selected: true }],
          };
        }),

      decreaseItem: (productId) =>
        set((state) => {
          const existingItem = state.items.find((item) => item.id === productId);
          if (!existingItem) return state;
          if (existingItem.quantity <= 1) {
            return { items: state.items.filter((item) => item.id !== productId) };
          }
          return {
            items: state.items.map((item) =>
              item.id === productId
                ? { ...item, quantity: item.quantity - 1 }
                : item
            ),
          };
        }),

      removeItem: (productId) =>
        set((state) => ({
          items: state.items.filter((item) => item.id !== productId),
        })),

      clearCart: () => set({ items: [] }),

      toggleSelect: (productId) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.id === productId ? { ...item, selected: !item.selected } : item
          ),
        })),

      toggleSelectAll: (value) =>
        set((state) => ({
          items: state.items.map((item) => ({ ...item, selected: value })),
        })),

      removeSelected: () =>
        set((state) => ({
          items: state.items.filter((item) => !item.selected),
        })),

      getTotalCount: () => get().items.reduce((sum, item) => sum + item.quantity, 0),

      getSelectedCount: () =>
        get()
          .items.filter((item) => item.selected)
          .reduce((sum, item) => sum + item.quantity, 0),

      getSelectedPrice: () =>
        get()
          .items.filter((item) => item.selected)
          .reduce((sum, item) => sum + item.price * item.quantity, 0),

      isAllSelected: () => {
        const items = get().items;
        return items.length > 0 && items.every((item) => item.selected);
      },
    }),
    {
      name: 'mall-cart-storage',
      storage: createJSONStorage(() => localStorage),
      version: 1,
      migrate: (persistedState, _version) => {
        const state = persistedState as Partial<CartState> | undefined;
        if (state?.items) {
          state.items = state.items.map((item) => ({
            selected: true,
            ...item,
          }));
        }
        return state as CartState;
      },
    }
  )
);

export default useCartStore;
