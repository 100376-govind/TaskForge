import React from 'react';

/**
 * Loader Spinner Component
 */
const Loader = ({ size = 'md', text = 'Loading...' }) => {
  const sizeMap = {
    sm: 'w-5 h-5 border-2',
    md: 'w-8 h-8 border-3',
    lg: 'w-12 h-12 border-4',
  };

  return (
    <div className="flex flex-col items-center justify-center p-8 space-y-3">
      <div
        className={`${
          sizeMap[size] || sizeMap.md
        } border-brand-500 border-t-transparent rounded-full animate-spin`}
      />
      {text && <p className="text-xs font-medium text-slate-500 dark:text-slate-400 animate-pulse">{text}</p>}
    </div>
  );
};

/**
 * Task Item Skeleton Screen Component
 */
export const TaskSkeletonLoader = () => {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 animate-pulse space-y-4 shadow-sm">
      <div className="flex justify-between items-start">
        <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded w-2/3"></div>
        <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded-full w-16"></div>
      </div>
      <div className="space-y-2">
        <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-full"></div>
        <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-3/4"></div>
      </div>
      <div className="pt-3 flex justify-between items-center border-t border-slate-100 dark:border-slate-800">
        <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-20"></div>
        <div className="flex space-x-2">
          <div className="h-7 bg-slate-200 dark:bg-slate-800 rounded-lg w-7"></div>
          <div className="h-7 bg-slate-200 dark:bg-slate-800 rounded-lg w-7"></div>
        </div>
      </div>
    </div>
  );
};

/**
 * Statistics Counters Skeleton Screen Component
 */
export const StatsSkeletonLoader = () => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-6 animate-pulse">
      {[...Array(6)].map((_, i) => (
        <div key={i} className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 shadow-sm">
          <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-16"></div>
          <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded w-10"></div>
        </div>
      ))}
    </div>
  );
};

export default Loader;
