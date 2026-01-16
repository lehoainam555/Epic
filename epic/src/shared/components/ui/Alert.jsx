import React, { memo, useEffect } from 'react';
import { FaCheckCircle, FaExclamationCircle, FaTimes } from 'react-icons/fa';

const Alert = memo(({ message, type = 'success', onClose, autoClose = 3000 }) => {
  useEffect(() => {
    if (autoClose && onClose) {
      const timer = setTimeout(onClose, autoClose);
      return () => clearTimeout(timer);
    }
  }, [autoClose, onClose]);

  const styles = {
    success: 'bg-green-600 border-green-500',
    error: 'bg-red-600 border-red-500',
    warning: 'bg-yellow-600 border-yellow-500',
    info: 'bg-blue-600 border-blue-500',
  };

  const icons = {
    success: <FaCheckCircle />,
    error: <FaExclamationCircle />,
    warning: <FaExclamationCircle />,
    info: <FaExclamationCircle />,
  };

  return (
    <div className={`fixed top-20 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-lg border text-white shadow-lg ${styles[type]}`}>
      {icons[type]}
      <span>{message}</span>
      {onClose && <button onClick={onClose} className="ml-2 hover:opacity-80"><FaTimes /></button>}
    </div>
  );
});

Alert.displayName = 'Alert';
export default Alert;
