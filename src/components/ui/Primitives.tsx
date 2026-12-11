import React from 'react';
import { AlertCircle, CheckCircle2, Info, Loader2, X } from 'lucide-react';
import { ToastItem } from '../../context/AppContext';

export const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const styles: Record<string, string> = {
    待确认: 'bg-[#C58C70]/15 text-[#9A5E42] border-[#C58C70]/35',
    待接收: 'bg-[#C58C70]/15 text-[#9A5E42] border-[#C58C70]/35',
    评估中: 'bg-[#C58C70]/15 text-[#9A5E42] border-[#C58C70]/35',
    已提交: 'bg-[#EFEEE8] text-[#373A35] border-[#DFDDD4]',
    待执行: 'bg-[#EFEEE8] text-[#373A35] border-[#DFDDD4]',
    已接受: 'bg-[#A9B8A6]/25 text-[#3B5140] border-[#A9B8A6]',
    已接收: 'bg-[#A9B8A6]/25 text-[#3B5140] border-[#A9B8A6]',
    已预约: 'bg-[#A9B8A6]/25 text-[#3B5140] border-[#A9B8A6]',
    处理中: 'bg-[#536B57]/12 text-[#536B57] border-[#536B57]/30',
    进行中: 'bg-[#536B57]/12 text-[#536B57] border-[#536B57]/30',
    执行中: 'bg-[#536B57]/12 text-[#536B57] border-[#536B57]/30',
    已安排协助: 'bg-[#536B57]/12 text-[#536B57] border-[#536B57]/30',
    已制定替代方案: 'bg-[#536B57]/15 text-[#3B5140] border-[#536B57]/40',
    已完成: 'bg-[#536B57] text-[#F7F6F2] border-[#536B57]',
    已实现: 'bg-[#536B57] text-[#F7F6F2] border-[#536B57]',
    已确认: 'bg-[#536B57] text-[#F7F6F2] border-[#536B57]',
    已安排: 'bg-[#536B57]/15 text-[#3B5140] border-[#536B57]/35',
    暂缓处理: 'bg-[#EFEEE8] text-[#85877F] border-[#DFDDD4]',
    已谢绝: 'bg-[#EFEEE8] text-[#85877F] border-[#DFDDD4]',
    今日已谢绝: 'bg-[#EFEEE8] text-[#85877F] border-[#DFDDD4]',
    已取消: 'bg-[#EFEEE8] text-[#85877F] border-[#DFDDD4]',
    待社工评估: 'bg-[#C58C70]/15 text-[#9A5E42] border-[#C58C70]/35',
    已转化为需求: 'bg-[#536B57]/15 text-[#3B5140] border-[#536B57]/35',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 text-xs font-medium border tracking-wide ${
        styles[status] || 'bg-[#EFEEE8] text-[#373A35] border-[#DFDDD4]'
      }`}
    >
      {status}
    </span>
  );
};

export const SectionTitle: React.FC<{
  kicker?: string;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}> = ({ kicker, title, subtitle, action }) => (
  <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#DFDDD4]">
    <div>
      {kicker && (
        <p className="font-serif-en text-xs uppercase tracking-[0.22em] text-[#85877F] mb-1.5">
          {kicker}
        </p>
      )}
      <h2 className="text-2xl font-semibold tracking-tight text-[#373A35]">{title}</h2>
      {subtitle && <p className="text-sm text-[#85877F] mt-1 max-w-2xl leading-relaxed">{subtitle}</p>}
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </div>
);

export const EmptyState: React.FC<{
  title: string;
  description: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}> = ({ title, description, action, icon }) => (
  <div className="border border-dashed border-[#D3D1C7] bg-[#EFEEE8]/60 p-10 text-center flex flex-col items-center justify-center">
    {icon && <div className="text-[#85877F] mb-3">{icon}</div>}
    <p className="text-base font-medium text-[#373A35]">{title}</p>
    <p className="text-sm text-[#85877F] mt-1 max-w-md">{description}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export const LoadingPanel: React.FC<{ label?: string }> = ({ label = '正在同步跨角色服务数据…' }) => (
  <div className="border border-[#DFDDD4] bg-white/60 p-10 flex flex-col items-center justify-center gap-3">
    <Loader2 className="w-5 h-5 animate-spin text-[#536B57]" />
    <p className="text-sm text-[#85877F]">{label}</p>
  </div>
);

export const ToastStack: React.FC<{ toasts: ToastItem[]; onDismiss: (id: string) => void }> = ({
  toasts,
  onDismiss,
}) => {
  if (toasts.length === 0) return null;
  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto border p-4 bg-[#F7F6F2] shadow-sm flex items-start gap-3 transition-all ${
            t.type === 'error'
              ? 'border-[#C58C70] bg-[#FAF3EF]'
              : t.type === 'success'
              ? 'border-[#536B57]'
              : 'border-[#A9B8A6]'
          }`}
        >
          {t.type === 'error' ? (
            <AlertCircle className="w-5 h-5 text-[#C58C70] shrink-0 mt-0.5" />
          ) : t.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-[#536B57] shrink-0 mt-0.5" />
          ) : (
            <Info className="w-5 h-5 text-[#536B57] shrink-0 mt-0.5" />
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-[#373A35]">{t.title}</p>
            {t.detail && <p className="text-xs text-[#85877F] mt-0.5 leading-relaxed">{t.detail}</p>}
          </div>
          <button
            onClick={() => onDismiss(t.id)}
            className="text-[#85877F] hover:text-[#373A35]"
            aria-label="关闭通知"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
