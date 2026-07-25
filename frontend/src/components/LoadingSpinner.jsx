import React from 'react';

const LoadingSpinner = ({ size = 'md', text = 'Loading...' }) => {
  const sizeClasses = {
    sm: 'w-5 h-5 border-2',
    md: 'w-8 h-8 border-3',
    lg: 'w-12 h-12 border-4'
  };

  return (
    <div className="flex flex-col items-center justify-center p-6 space-y-3">
      <div
        className={`${sizeClasses[size] || sizeClasses.md} border-brand-500 border-t-transparent rounded-full animate-spin`}
      />
      {text && <p className="text-sm font-medium text-slate-400 animate-pulse">{text}</p>}
    </div>
  );
};

export const TaskSkeleton = () => {
  return (
    <div className="glass-card rounded-xl p-5 border border-slate-800 animate-pulse space-y-4">
      <div className="flex justify-between items-start">
        <div className="h-6 bg-slate-800 rounded w-3/4"></div>
        <div className="h-5 bg-slate-800 rounded-full w-16"></div>
      </div>
      <div className="space-y-2">
        <div className="h-4 bg-slate-800 rounded w-full"></div>
        <div className="h-4 bg-slate-800 rounded w-2/3"></div>
      </div>
      <div className="pt-2 flex justify-between items-center border-t border-slate-800">
        <div className="h-4 bg-slate-800 rounded w-24"></div>
        <div className="flex space-x-2">
          <div className="h-8 bg-slate-800 rounded w-8"></div>
          <div className="h-8 bg-slate-800 rounded w-8"></div>
        </div>
      </div>
    </div>
  );
};

export default LoadingSpinner;
