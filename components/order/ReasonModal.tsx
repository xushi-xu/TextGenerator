// components/order/ReasonModal.tsx
// 通用「填写原因」弹窗 - 客户端组件
// ----------------------------------------------------
// 买家申请售后、管理员驳回退款 共用同一套交互：
//   - 预设原因 chip（点一下填入）
//   - 自由文本 textarea
//   - 确认按钮在原因为空时禁用
// 受控组件：open / onClose / onConfirm 由调用方管理
// ----------------------------------------------------

'use client';

import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

interface ReasonModalProps {
  open: boolean;
  title: string;
  description?: string;
  /** 预设原因，点击即填入文本框 */
  presets?: string[];
  placeholder?: string;
  confirmText?: string;
  /** 确认按钮配色（Tailwind） */
  confirmColor?: string;
  /** 提交中：禁用按钮、显示 loading */
  loading?: boolean;
  onConfirm: (reason: string) => void;
  onClose: () => void;
}

const ReasonModal = ({
  open,
  title,
  description,
  presets = [],
  placeholder = '请填写原因…',
  confirmText = '确认提交',
  confirmColor = 'bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600',
  loading = false,
  onConfirm,
  onClose,
}: ReasonModalProps) => {
  const [reason, setReason] = useState('');

  // 每次打开时清空上一次的输入
  useEffect(() => {
    if (open) setReason('');
  }, [open]);

  // ESC 关闭 + 锁定 body 滚动
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !loading) onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, loading, onClose]);

  if (!open) return null;

  const trimmed = reason.trim();
  const canSubmit = trimmed.length > 0 && !loading;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      {/* 遮罩 */}
      <button
        type="button"
        aria-label="关闭"
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={() => !loading && onClose()}
      />

      {/* 弹窗主体 */}
      <div className="relative w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl p-5 shadow-2xl animate-[slideUp_.2s_ease-out]">
        <div className="flex items-start justify-between mb-1">
          <h3 className="text-base font-bold text-gray-900">{title}</h3>
          <button
            type="button"
            onClick={() => !loading && onClose()}
            className="-mr-1 -mt-1 p-1 text-gray-400 hover:text-gray-600 disabled:opacity-40"
            disabled={loading}
            aria-label="关闭"
          >
            <X size={20} />
          </button>
        </div>

        {description && (
          <p className="text-xs text-gray-500 mb-3">{description}</p>
        )}

        {/* 预设原因 chips */}
        {presets.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-3">
            {presets.map((p) => {
              const active = trimmed === p;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => setReason(p)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                    active
                      ? 'border-red-400 bg-red-50 text-red-600'
                      : 'border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
                >
                  {p}
                </button>
              );
            })}
          </div>
        )}

        {/* 自由文本 */}
        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder={placeholder}
          rows={3}
          maxLength={200}
          autoFocus
          className="w-full rounded-xl border border-gray-200 p-3 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-red-200 focus:border-red-300 resize-none"
        />
        <div className="text-right text-[11px] text-gray-400 mt-1">
          {trimmed.length}/200
        </div>

        {/* 操作按钮 */}
        <div className="flex gap-2 mt-3">
          <button
            type="button"
            onClick={() => !loading && onClose()}
            disabled={loading}
            className="flex-1 py-2.5 rounded-full border border-gray-300 text-gray-700 text-sm font-semibold hover:bg-gray-50 disabled:opacity-50"
          >
            取消
          </button>
          <button
            type="button"
            onClick={() => canSubmit && onConfirm(trimmed)}
            disabled={!canSubmit}
            className={`flex-1 py-2.5 rounded-full text-white text-sm font-bold shadow-md disabled:opacity-50 disabled:cursor-not-allowed ${confirmColor}`}
          >
            {loading ? '处理中…' : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReasonModal;
