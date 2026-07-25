import React from 'react';
import { useTask } from '../hooks/useTask';
import { Search as SearchIcon, X } from 'lucide-react';

const Search = () => {
  const { filters, updateFilters } = useTask();

  return (
    <div className="relative w-full">
      <SearchIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-400 w-4 h-4" />
      <input
        type="text"
        placeholder="Search tasks by title or description..."
        value={filters.search}
        onChange={(e) => updateFilters({ search: e.target.value })}
        className="w-full pl-10 pr-9 py-2 text-sm bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition shadow-sm"
      />
      {filters.search && (
        <button
          onClick={() => updateFilters({ search: '' })}
          className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-md"
          title="Clear Search"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};

export default Search;
