// app/admin/products/page.tsx
// 商品管理列表（先做只读视图）
// ----------------------------------------------------
// 真实项目这里会加：上下架、改价、改库存、新增等
// 当前仅展示，配套的 Server Action 留作下一次迭代
// ----------------------------------------------------

import Image from 'next/image';
import { getAllProducts } from '@/lib/db';

const formatRMB = (n: number) =>
  `¥${n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default async function AdminProductsPage() {
  const { data: products } = await getAllProducts({ pageSize: 999 });

  return (
    <div className="p-8 max-w-7xl">
      <header className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">商品管理</h1>
          <p className="text-sm text-slate-500 mt-1">共 {products.length} 件商品</p>
        </div>
        <button
          disabled
          className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
          title="演示用，未实现"
        >
          + 新增商品
        </button>
      </header>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
            <tr>
              <th className="text-left px-5 py-3 font-medium">ID</th>
              <th className="text-left px-5 py-3 font-medium">商品</th>
              <th className="text-left px-5 py-3 font-medium">分类</th>
              <th className="text-right px-5 py-3 font-medium">售价</th>
              <th className="text-right px-5 py-3 font-medium">原价</th>
              <th className="text-right px-5 py-3 font-medium">库存</th>
              <th className="text-right px-5 py-3 font-medium">销量</th>
              <th className="text-center px-5 py-3 font-medium">状态</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-t border-slate-100 hover:bg-slate-50">
                <td className="px-5 py-3 text-slate-500 text-xs font-mono">#{p.id}</td>
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <div className="relative w-10 h-10 rounded bg-slate-50 overflow-hidden shrink-0">
                      <Image src={p.image} alt={p.name} fill sizes="40px" className="object-cover" />
                    </div>
                    <div>
                      <div className="text-slate-900 max-w-xs truncate">{p.name}</div>
                      <div className="text-[11px] text-slate-400">{p.description?.slice(0, 30)}…</div>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3 text-slate-700 text-xs">{p.categoryId}</td>
                <td className="px-5 py-3 text-right font-semibold text-red-500">
                  {formatRMB(p.price)}
                </td>
                <td className="px-5 py-3 text-right text-slate-400 line-through text-xs">
                  {p.originalPrice ? formatRMB(p.originalPrice) : '—'}
                </td>
                <td className="px-5 py-3 text-right text-slate-700">{p.stock}</td>
                <td className="px-5 py-3 text-right text-slate-700">{p.salesCount}</td>
                <td className="px-5 py-3 text-center">
                  {p.isHot && (
                    <span className="text-xs font-semibold px-2 py-0.5 rounded bg-orange-50 text-orange-500 mr-1">
                      HOT
                    </span>
                  )}
                  {p.isFlashSale && (
                    <span className="text-xs font-semibold px-2 py-0.5 rounded bg-purple-50 text-purple-500">
                      秒杀
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
