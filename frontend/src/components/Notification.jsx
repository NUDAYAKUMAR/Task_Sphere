import React, { useEffect } from 'react';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';

const Notification = ({ type = 'success', message, onClose, duration = 4000 }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [duration, onClose]);

  const styles = {
    success: {
      bg: 'bg-emerald-950/80 border-emerald-500/30 text-emerald-200',
      icon: <CheckCircle className="h-5 w-5 text-emerald-400" />,
      bar: 'bg-emerald-500',
    },
    error: {
      bg: 'bg-rose-950/80 border-rose-500/30 text-rose-200',
      icon: <AlertCircle className="h-5 w-5 text-rose-400" />,
      bar: 'bg-rose-500',
    },
    info: {
      bg: 'bg-sky-950/80 border-sky-500/30 text-sky-200',
      icon: <Info className="h-5 w-5 text-sky-400" />,
      bar: 'bg-sky-500',
    },
  };

  const currentStyle = styles[type] || styles.info;

  return (
    <div className={`fixed bottom-5 right-5 z-50 flex max-w-sm w-full items-start gap-3 rounded-xl border p-4 shadow-2xl backdrop-blur-md transition-all duration-300 transform translate-y-0 animate-fade-in-up ${currentStyle.bg}`}>
      <div className="flex-shrink-0 mt-0.5">{currentStyle.icon}</div>
      <div className="flex-1 text-sm font-medium pr-2">{message}</div>
      <button
        onClick={onClose}
        className="flex-shrink-0 text-slate-400 hover:text-slate-200 focus:outline-none transition-colors"
      >
        <X className="h-4 w-4" />
      </button>
      <div className="absolute bottom-0 left-0 h-1 rounded-b-xl overflow-hidden w-full bg-slate-800/30">
        <div 
          className={`h-full transition-all duration-[4000ms] linear ${currentStyle.bar}`}
          style={{ 
            animation: `shrinkWidth ${duration}ms linear forwards` 
          }}
        />
      </div>
      
      {/* Keyframe injection */}
      <style>{`
        @keyframes shrinkWidth {
          from { width: 100%; }
          to { width: 0%; }
        }
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(1rem);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in-up {
          animation: fadeInUp 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default Notification;
