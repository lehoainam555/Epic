import React, { memo } from 'react';

const Skeleton = memo(({ className = '', variant = 'rectangular' }) => {
  const baseClasses = 'animate-pulse bg-epic-gray';
  const variantClasses = {
    rectangular: 'rounded',
    circular: 'rounded-full',
    text: 'rounded h-4',
  };

  return <div className={`${baseClasses} ${variantClasses[variant]} ${className}`} />;
});

Skeleton.displayName = 'Skeleton';
export default Skeleton;
