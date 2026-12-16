import { CheckCircle2, AlertCircle } from 'lucide-react';

export default function Toast({ toasts }) {
  if (!toasts.length) return null;

  return (
    <div className="toast-container" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast ${toast.type}`}>
          {toast.type === 'success' ? (
            <CheckCircle2 size={18} color="#4ade80" />
          ) : (
            <AlertCircle size={18} color="#f87171" />
          )}
          <span>{toast.message}</span>
        </div>
      ))}
    </div>
  );
}
