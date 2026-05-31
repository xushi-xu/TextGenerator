// app/checkout/page.tsx
// 确认订单页 - 提交时调用 Server Action
// ----------------------------------------------------
// 关键技术点：
// 1. 用 useTransition 包裹 Server Action 调用
//    → isPending 自动反映「正在提交」状态
//    → 不会阻塞 UI，用户能继续滚动浏览
// 2. Server Action 像调用本地函数一样：const result = await createOrder(input)
//    无需 fetch、无需 try-fetch-catch、无需手写 endpoint
// ----------------------------------------------------

'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import Image from 'next/image';
import { ArrowLeft, MapPin } from 'lucide-react';
import useCartStore from '@/stores/useCartStore';
import { createOrder } from '@/lib/actions';
import type { ShippingAddress } from '@/types';

export default function CheckoutPage() {
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const clearCart = useCartStore((s) => s.clearCart);

  // 只结算"选中"的商品
  const selectedItems = items.filter((i) => i.selected);
  const totalPrice = selectedItems.reduce(
    (sum, i) => sum + i.price * i.quantity,
    0
  );
  const totalCount = selectedItems.reduce((sum, i) => sum + i.quantity, 0);

  const [address, setAddress] = useState<ShippingAddress>({
    name: 'Marvel',
    phone: '13800138000',
    address: '上海市浦东新区世纪大道 100 号',
  });

  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = () => {
    if (selectedItems.length === 0) {
      setError('购物车没有选中的商品');
      return;
    }
    setError(null);

    // 用 startTransition 让 Server Action 调用「不阻塞 UI」
    // isPending 会自动追踪 transition 的 pending 状态
    startTransition(async () => {
      const result = await createOrder({
        items: selectedItems.map((i) => ({
          productId: i.id,
          name: i.name,
          image: i.image,
          price: i.price,
          quantity: i.quantity,
        })),
        shippingAddress: address,
      });

      if (!result.ok) {
        setError(result.error);
        return;
      }

      // 下单成功：清空选中商品 + 跳转订单页
      selectedItems.forEach((i) => useCartStore.getState().removeItem(i.id));
      router.push(`/order/${result.data.orderId}`);
    });
  };

  if (selectedItems.length === 0) {
    return (
      <main className="min-h-screen bg-gray-100 flex flex-col items-center justify-center gap-3">
        <div className="text-5xl">🛒</div>
        <div className="text-gray-600">没有选中的商品</div>
        <button
          onClick={() => router.push('/cart')}
          className="mt-2 px-5 py-2 bg-red-500 text-white rounded-full text-sm font-semibold"
        >
          去购物车
        </button>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-100 pb-28">
      <header className="sticky top-0 z-20 bg-white border-b border-gray-100">
        <div className="max-w-6xl mx-auto flex items-center justify-between px-3 py-3">
          <button
            onClick={() => router.back()}
            className="w-9 h-9 flex items-center justify-center text-gray-700"
            aria-label="返回"
          >
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-base font-bold text-gray-900">确认订单</h1>
          <span className="w-9" />
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-3 py-3 space-y-3">
        {/* 收货地址表单 */}
        <section className="bg-white rounded-2xl p-4 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-gray-900">
            <MapPin size={16} className="text-red-500" />
            收货地址
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={address.name}
              onChange={(e) => setAddress({ ...address, name: e.target.value })}
              placeholder="收货人姓名"
              className="px-3 py-2 bg-gray-50 rounded-lg text-sm border border-transparent focus:border-red-300 outline-none"
            />
            <input
              type="tel"
              value={address.phone}
              onChange={(e) => setAddress({ ...address, phone: e.target.value })}
              placeholder="手机号 (1开头11位)"
              className="px-3 py-2 bg-gray-50 rounded-lg text-sm border border-transparent focus:border-red-300 outline-none"
            />
          </div>
          <textarea
            value={address.address}
            onChange={(e) => setAddress({ ...address, address: e.target.value })}
            placeholder="详细地址"
            rows={2}
            className="w-full px-3 py-2 bg-gray-50 rounded-lg text-sm border border-transparent focus:border-red-300 outline-none resize-none"
          />
        </section>

        {/* 订单商品 */}
        <section className="bg-white rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-gray-900">商品清单</h3>
            <span className="text-xs text-gray-500">共 {totalCount} 件</span>
          </div>
          <div className="space-y-3 divide-y divide-gray-100">
            {selectedItems.map((item) => (
              <div key={item.id} className="flex gap-3 pt-3 first:pt-0">
                <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-gray-50 shrink-0">
                  <Image src={item.image} alt={item.name} fill sizes="64px" className="object-cover" />
                </div>
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div className="text-sm text-gray-900 line-clamp-2">{item.name}</div>
                  <div className="flex items-center justify-between">
                    <span className="text-red-500 font-bold">¥{item.price.toFixed(2)}</span>
                    <span className="text-sm text-gray-500">x{item.quantity}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 价格明细 */}
        <section className="bg-white rounded-2xl p-4 space-y-2 text-sm">
          <div className="flex justify-between text-gray-600">
            <span>商品金额</span>
            <span>¥{totalPrice.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-gray-600">
            <span>运费</span>
            <span className="text-green-500">免邮</span>
          </div>
          <div className="flex justify-between text-gray-600">
            <span>优惠</span>
            <span>-¥0.00</span>
          </div>
          <div className="border-t border-gray-100 pt-2 flex justify-between font-bold">
            <span className="text-gray-900">应付总计</span>
            <span className="text-red-500 text-lg">¥{totalPrice.toFixed(2)}</span>
          </div>
        </section>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-3 py-2">
            ⚠️ {error}
          </div>
        )}
      </div>

      {/* 底部固定提交栏 */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-100 shadow-2xl pb-safe">
        <div className="max-w-6xl mx-auto flex items-center gap-3 p-3">
          <div className="flex-1">
            <div className="text-xs text-gray-500">应付</div>
            <div className="text-red-500 font-black text-xl leading-none">
              ¥{totalPrice.toFixed(2)}
            </div>
          </div>
          <button
            onClick={handleSubmit}
            disabled={isPending}
            className={`px-8 py-3 rounded-full font-bold text-white shadow-md transition-all ${
              isPending
                ? 'bg-gray-400 cursor-wait'
                : 'bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700'
            }`}
          >
            {isPending ? '提交中...' : `提交订单 (${totalCount})`}
          </button>
        </div>
      </div>
    </main>
  );
}
