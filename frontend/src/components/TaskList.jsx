import React from 'react';
import { useTask } from '../hooks/useTask';
import TaskCard from './TaskCard';
import { TaskSkeletonLoader } from './Loader';
import {
  ArrowUpDown,
  FilterX,
  Sparkles,
  Plus
} from 'lucide-react';

const TaskList = () => {
  const { tasks, loading, filters, updateFilters, openCreateModal, resetFilters } = useTask();

  return (
    <div className="space-y-4">
      {/* Header Controls: Sorting & Count */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-3 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex items-center space-x-2">
          <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            {filters.status === 'all' ? 'All Tasks' : `${filters.status.toUpperCase()} Tasks`}
          </span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-bold">
            {tasks.length}
          </span>
        </div>

        {/* Sorting Dropdown */}
        <div className="flex items-center space-x-2 w-full sm:w-auto justify-between sm:justify-end">
          <div className="flex items-center space-x-1.5 text-xs text-slate-500 dark:text-slate-400">
            <ArrowUpDown className="w-3.5 h-3.5" />
            <span>Sort by:</span>
          </div>
          <select
            value={filters.sortBy}
            onChange={(e) => updateFilters({ sortBy: e.target.value })}
            className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-xs rounded-xl px-3 py-1.5 focus:outline-none focus:border-brand-500"
          >
            <option value="newest">Newest Created</option>
            <option value="oldest">Oldest Created</option>
            <option value="dueDate">Due Date</option>
            <option value="priority">Priority Level</option>
            <option value="title">Title (A-Z)</option>
          </select>
        </div>
      </div>

      {/* Loading Skeletons */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <TaskSkeletonLoader />
          <TaskSkeletonLoader />
          <TaskSkeletonLoader />
        </div>
      ) : tasks.length > 0 ? (
        /* Task Cards Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tasks.map((task) => (
            <TaskCard key={task._id} task={task} />
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 text-center border border-slate-200 dark:border-slate-800 my-8 space-y-4 max-w-md mx-auto shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-brand-500/10 text-brand-500 flex items-center justify-center mx-auto">
            <Sparkles className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">No Tasks Found</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {filters.search || filters.status !== 'all' || filters.priority !== 'all'
                ? 'No tasks match your active search or filter criteria.'
                : "You don't have any tasks created yet. Click below to create your first task!"}
            </p>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            {filters.search || filters.status !== 'all' || filters.priority !== 'all' ? (
              <button
                onClick={resetFilters}
                className="flex items-center space-x-2 px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium rounded-xl transition"
              >
                <FilterX className="w-4 h-4" />
                <span>Clear Filters</span>
              </button>
            ) : null}

            <button
              onClick={openCreateModal}
              className="flex items-center space-x-2 px-5 py-2.5 bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-500 hover:to-brand-400 text-white font-semibold rounded-xl text-xs shadow-glow transition"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Task</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskList;
