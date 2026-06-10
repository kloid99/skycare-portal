import React, { useEffect } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'info' | 'error';
}

interface ToastProps {
  toasts: ToastItem[];
  setToasts: React.Dispatch<React.SetStateAction<ToastItem[]>>;
}

export const Toast: React.FC<ToastProps> = ({ toasts, setToasts }) => {
  const removeToast = (id: string) => {
    setToasts((current) => current.filter((t) => t.id !== id));
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-sm w-full font-sans">
      {toasts.map((toast) => {
        const Icon = 
          toast.type === 'success' 
            ? CheckCircle2 
            : toast.type === 'error' 
              ? AlertCircle 
              : Info;
        
        const bgColor = 
          toast.type === 'success' 
            ? 'bg-emerald-50 text-emerald-900 border-emerald-200' 
            : toast.type === 'error' 
              ? 'bg-rose-50 text-rose-900 border-rose-200' 
              : 'bg-blue-50 text-blue-900 border-blue-200';

        const iconColor = 
          toast.type === 'success' 
            ? 'text-emerald-600' 
            : toast.type === 'error' 
              ? 'text-rose-600' 
              : 'text-blue-600';

        // Auto remove toast
        return (
          <div
            key={toast.id}
            className={`flex items-start gap-3 p-4 rounded-xl border shadow-lg ${bgColor} transform animate-slide-in transition-all duration-300`}
            id={`toast-${toast.id}`}
          >
            <Icon className={`w-5 h-5 shrink-0 ${iconColor} mt-0.5`} />
            <div className="flex-grow text-sm font-medium">
              {toast.message}
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-gray-400 hover:text-gray-600 cursor-pointer shrink-0 transition-colors"
              aria-label="Close Toast"
              id={`close-toast-${toast.id}`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
