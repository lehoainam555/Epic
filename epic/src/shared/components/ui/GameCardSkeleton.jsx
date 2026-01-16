import React, { memo } from 'react';
import Skeleton from './Skeleton';

const GameCardSkeleton = memo(({ count = 5 }) => (
  <>
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="bg-epic-gray rounded-lg overflow-hidden">
        <Skeleton className="w-full h-64" />
        <div className="p-4 space-y-2">
          <Skeleton variant="text" className="w-3/4 h-5" />
          <Skeleton variant="text" className="w-1/4 h-4" />
        </div>
      </div>
    ))}
  </>
));

GameCardSkeleton.displayName = 'GameCardSkeleton';
export default GameCardSkeleton;
