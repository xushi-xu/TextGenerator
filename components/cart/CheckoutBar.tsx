// components/cart/CheckoutBar.tsx

'use client';

import { useRouter } from 'next/navigation';
import useCartStore from '@/stores/useCartStore';
import Checkbox from './Checkbox';

interface CheckoutBarProps {
  isEditMode: boolean;
}

const CheckoutBar = ({ isEditMode }: CheckoutBarProps) => {
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const toggleSelectAll = useCartStore((s) => s.toggleSelectAll);
  const removeSelected = useCartStore((s) => s.removeSelected);

  const allSelected = items.length > 0 && items.every((i) => i.selected);
  const selectedItems = items.filter((i) => i.selected);
  const selectedCount = selectedItems.reduce((s, i) => s + i.quantity, 0);
  const selectedPrice = selectedItems.reduce((s, i) => s + i.price * i.quantity, 0);

  const handleCheckout = () => {
    if (selectedCount === 0) {
      alert('请先选择要结算的商品');
      return;
    }
    // 跳转到确认订单页（不再用 alert，进入真实下单流程）
    router.push('/checkout');
  };

  const handleDelete = () => {
    if (selectedCount === 0) {
      alert('请先选择要删除的商品');
      return;
    }
    if (confirm(`确定删除选中的 ${selectedCount} 件商品吗？`)) {
      removeSelected();
    }
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-gray-100 shadow-2xl pb-safe">
      <div className="max-w-6xl mx-auto flex items-center gap-3 p-3">
        <button
          onClick={() => toggleSelectAll(!allSelected)}
          className="flex items-center gap-1.5 shrink-0"
        >
          <Checkbox checked={allSelected} onChange={() => toggleSelectAll(!allSelected)} />
          <span className="text-sm text-gray-700">全选</span>
        </button>

        {!isEditMode && (
          <div className="flex-1 text-right min-w-0">
            <div className="text-xs text-gray-500">
              合计 <span className="text-[10px] text-gray-400">（不含运费）</span>
            </div>
            <div className="text-red-500 font-black text-xl leading-none mt-0.5">
              ¥{selectedPrice.toFixed(2)}
            </div>
          </div>
        )}

        {isEditMode && <div className="flex-1" />}

        {!isEditMode ? (
          <button
            onClick={handleCheckout}
            className={`shrink-0 font-bold text-white px-6 py-3 rounded-full transition-all shadow-md ${
              selectedCount > 0
                ? 'bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700'
                : 'bg-gray-300 cursor-not-allowed'
            }`}
          >
            结算 {selectedCount > 0 && `(${selectedCount})`}
          </button>
        ) : (
          <button
            onClick={handleDelete}
            className={`shrink-0 font-bold px-6 py-3 rounded-full border-2 transition-all ${
              selectedCount > 0
                ? 'border-red-500 text-red-500 hover:bg-red-50'
                : 'border-gray-300 text-gray-300 cursor-not-allowed'
            }`}
          >
            删除 {selectedCount > 0 && `(${selectedCount})`}
          </button>
        )}
      </div>
    </div>
  );
};

export default CheckoutBar;
