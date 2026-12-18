import React, { useEffect } from 'react';

interface ToastProps {
  message: string | null;
  onClose: () => void;
  duration?: number;
}

export const Toast: React.FC<ToastProps> = ({ message, onClose, duration = 3000 }) => {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => {
      onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [message, onClose, duration]);

  if (!message) return null;

  return (
    <div
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[200] px-6 py-3 rounded-full text-sm font-semibold text-white shadow-2xl transition-all duration-300 pointer-events-none"
      style={{
        background: 'linear-gradient(180deg, #35322d, #141210 70%)',
        boxShadow: '0 10px 30px rgba(22, 20, 17, 0.25), inset 0 1px 0 rgba(255,255,255,0.12)'
      }}
    >
      {message}
    </div>
  );
};
