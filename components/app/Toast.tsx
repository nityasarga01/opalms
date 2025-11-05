import React, { useEffect, useState } from 'react';
import { ToastType } from '../../contexts/ToastContext';
import CheckCircleIcon from '../icons/CheckCircleIcon';
import ExclamationTriangleIcon from '../icons/ExclamationTriangleIcon';
import InformationCircleIcon from '../icons/InformationCircleIcon';
import XIcon from '../icons/XIcon';

interface ToastProps {
  message: string;
  type: ToastType;
  onDismiss: () => void;
  duration?: number;
}

const toastConfig = {
  success: {
    icon: <CheckCircleIcon className="w-6 h-6 text-green-500" />,
    bg: 'bg-green-50',
    border: 'border-green-400',
  },
  error: {
    icon: <ExclamationTriangleIcon className="w-6 h-6 text-red-500" />,
    bg: 'bg-red-50',
    border: 'border-red-400',
  },
  info: {
    icon: <InformationCircleIcon className="w-6 h-6 text-blue-500" />,
    bg: 'bg-blue-50',
    border: 'border-blue-400',
  },
};

const Toast: React.FC<ToastProps> = ({ message, type, onDismiss, duration = 5000 }) => {
  const [isFadingOut, setIsFadingOut] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsFadingOut(true);
      setTimeout(onDismiss, 300); // Wait for fade out animation
    }, duration);

    return () => clearTimeout(timer);
  }, [onDismiss, duration]);

  const handleDismiss = () => {
    setIsFadingOut(true);
    setTimeout(onDismiss, 300);
  };

  const config = toastConfig[type];

  return (
    <div
      className={`flex items-start p-4 w-full rounded-lg shadow-lg border-l-4 transition-all duration-300 ${config.bg} ${config.border} ${isFadingOut ? 'opacity-0 scale-95' : 'opacity-100 scale-100'}`}
      role="alert"
    >
      <div className="flex-shrink-0">{config.icon}</div>
      <div className="ml-3 w-0 flex-1 pt-0.5">
        <p className="text-sm font-medium text-gray-900">{message}</p>
      </div>
      <div className="ml-4 flex-shrink-0 flex">
        <button
          onClick={handleDismiss}
          className="inline-flex rounded-md bg-transparent text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500"
        >
          <span className="sr-only">Close</span>
          <XIcon className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
};

export default Toast;
