import React, { useEffect } from 'react';

// DEPRECATED: This component is no longer in use.
// The global toast notification system is now handled by hooks/useNotifications.tsx.
interface NotificationProps {
  message: string;
  type: 'success' | 'error';
  onClose: () => void;
}

const Notification: React.FC<NotificationProps> = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 5000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const baseClasses = "fixed top-20 right-5 p-4 rounded-lg shadow-lg text-white max-w-sm z-50 transition-transform transform";
  const typeClasses = {
    success: 'bg-green-500',
    error: 'bg-red-500',
  };

  return (
    <div className={`${baseClasses} ${typeClasses[type]}`}>
      <div className="flex items-start">
        <p className="flex-1">{message}</p>
        <button onClick={onClose} className="ml-4 p-1 rounded-full hover:bg-white/20">&times;</button>
      </div>
    </div>
  );
};

export default Notification;