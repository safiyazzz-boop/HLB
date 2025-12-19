import React, { useEffect } from 'react';
import { X, CheckCircle, AlertCircle, Info, Loader } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info' | 'loading';

interface ToastProps {
  id: string;
  type: ToastType;
  message: string;
  onClose: (id: string) => void;
  duration?: number;
}

const Toast: React.FC<ToastProps> = ({ id, type, message, onClose, duration = 5000 }) => {
  useEffect(() => {
    if (type !== 'loading' && duration > 0) {
      const timer = setTimeout(() => onClose(id), duration);
      return () => clearTimeout(timer);
    }
  }, [id, type, duration, onClose]);

  const getStyles = () => {
    switch (type) {
      case 'success':
        return 'bg-green-500 text-white';
      case 'error':
        return 'bg-red-500 text-white';
      case 'info':
        return 'bg-blue-500 text-white';
      case 'loading':
        return 'bg-gray-600 text-white';
      default:
        return 'bg-gray-600 text-white';
    }
  };

  const getIcon = () => {
    switch (type) {
      case 'success':
        return <CheckCircle size={18} className="flex-shrink-0" />;
      case 'error':
        return <AlertCircle size={18} className="flex-shrink-0" />;
      case 'info':
        return <Info size={18} className="flex-shrink-0" />;
      case 'loading':
        return <Loader size={18} className="flex-shrink-0 animate-spin" />;
      default:
        return null;
    }
  };

  return (
    <div
      className={`
        animate-fade-in
        ${getStyles()}
        rounded-lg
        px-4 py-3
        shadow-lg
        flex items-center gap-3
        max-w-sm
        min-w-[280px]
        text-sm
      `}
      role="alert"
    >
      {getIcon()}
      <span className="flex-1">{message}</span>
      {type !== 'loading' && (
        <button
          onClick={() => onClose(id)}
          className="flex-shrink-0 hover:opacity-80 transition-opacity"
          aria-label="Fermer la notification"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
};

export default Toast;
