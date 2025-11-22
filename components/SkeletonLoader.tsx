import React from 'react';

interface SkeletonLoaderProps {
  className?: string;
}

const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({ className }) => {
  return (
    <div className={`animate-pulse bg-gray-200 dark:bg-slate-700 rounded-lg ${className}`}>
    </div>
  );
};

export default SkeletonLoader;
