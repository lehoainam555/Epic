import React, { memo } from 'react';
import { FaExclamationTriangle } from 'react-icons/fa';

const ErrorMessage = memo(({ message = 'Something went wrong', onRetry }) => (
  <div className="flex flex-col items-center justify-center py-12 text-center">
    <FaExclamationTriangle className="text-red-500 text-4xl mb-4" />
    <p className="text-gray-400 mb-4">{message}</p>
    {onRetry && (
      <button onClick={onRetry} className="px-6 py-2 bg-epic-blue hover:bg-epic-blue-hover text-white rounded">
        Try Again
      </button>
    )}
  </div>
));

ErrorMessage.displayName = 'ErrorMessage';
export default ErrorMessage;
