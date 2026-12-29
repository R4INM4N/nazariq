import React from 'react';
import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useApp();
  if (toasts.length === 0) return null;

  return (
    <div className="toast-stack no-print" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast ${toast.type}`}>
          {toast.type === 'success' && <CheckCircle2 size={16} color="#35c4a3" />}
          {toast.type === 'info' && <Info size={16} color="#7dc2f7" />}
          {toast.type === 'error' && <AlertCircle size={16} color="#ffffff" />}
          <span style={{ flex: 1 }}>{toast.text}</span>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            style={{ background: 'transparent', border: 'none', color: '#dbe4ed', cursor: 'pointer', padding: 2 }}
            aria-label="Dismiss notification"
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
};
