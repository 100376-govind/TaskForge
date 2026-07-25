import React from 'react';
import { useTask } from '../hooks/useTask';
import { formatDateShort } from '../utils/dateFormatter';
import {
  ListTodo,
  CheckCircle2,
  Clock,
  Flame,
  AlertCircle,
  CalendarDays,
  TrendingUp,
  History
} from 'lucide-react';

const Statistics = () => {
  const { stats, updateFilters } = useTask();

  const cards = [
    {
      id: 'total',
      title: 'Total Tasks',
      value: stats.totalTasks,
      icon: ListTodo,
      gradient: 'from-blue-500/10 to-indigo-500/5',
      borderColor: 'border-blue-500/20',
      iconColor: 'text-blue-500',
      onClick: () => updateFilters({ status: 'all', priority: 'all' }),
    },
    {
      id: 'completed',
      title: 'Completed Tasks',
      value: stats.completedTasks,
      icon: CheckCircle2,
      gradient: 'from-emerald-500/10 to-teal-500/5',
      borderColor: 'border-emerald-500/20',
      iconColor: 'text-emerald-500',
      onClick: () => updateFilters({ status: 'completed' }),
    },
    {
      id: 'pending',
      title: 'Pending Tasks',
      value: stats.pendingTasks,
      icon: Clock,
      gradient: 'from-amber-500/10 to-orange-500/5',
      borderColor: 'border-amber-500/20',
      iconColor: 'text-amber-500',
      onClick: () => updateFilters({ status: 'pending' }),
    },
    {
      id: 'overdue',
      title: 'Overdue Tasks',
      value: stats.overdueTasks || 0,
      icon: AlertCircle,
      gradient: 'from-rose-500/10 to-red-500/5',
      borderColor: 'border-rose-500/30',
      iconColor: 'text-rose-500',
      onClick: () => updateFilters({ status: 'pending' }),
    },
    {
      id: 'highPriority',
      title: 'High Priority',
      value: stats.highPriorityTasks,
      icon: Flame,
      gradient: 'from-purple-500/10 to-pink-500/5',
      borderColor: 'border-purple-500/20',
      iconColor: 'text-purple-500',
      onClick: () => updateFilters({ priority: 'high' }),
    },
    {
      id: 'todays',
      title: "Today's Tasks",
      value: stats.todaysTasks || 0,
      icon: CalendarDays,
      gradient: 'from-cyan-500/10 to-blue-500/5',
      borderColor: 'border-cyan-500/20',
      iconColor: 'text-cyan-500',
      onClick: () => updateFilters({ sortBy: 'dueDate' }),
    },
  ];

  return (
    <div className="space-y-4 mb-6">
      {/* 6 Metric Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.id}
              onClick={card.onClick}
              className={`p-3.5 rounded-2xl text-left bg-white dark:bg-slate-900 border ${card.borderColor} border-slate-200 dark:border-slate-800 bg-gradient-to-br ${card.gradient} shadow-sm transition transform hover:-translate-y-0.5 active:scale-95`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  {card.title}
                </span>
                <div className={`p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 ${card.iconColor}`}>
                  <Icon className="w-3.5 h-3.5" />
                </div>
              </div>
              <div className="mt-2">
                <span className="text-xl lg:text-2xl font-extrabold text-slate-900 dark:text-white">
                  {card.value}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Completion Progress Bar + Recent Activity Widget */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Progress Bar */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-3 w-full sm:w-auto">
            <div className="p-2 rounded-xl bg-brand-500/10 text-brand-500">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Overall Task Completion</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {stats.completedTasks} of {stats.totalTasks} total tasks finished
              </p>
            </div>
          </div>

          <div className="w-full sm:w-64 flex items-center space-x-3">
            <div className="flex-1 h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-200 dark:border-slate-700/50">
              <div
                className="h-full bg-gradient-to-r from-brand-500 via-indigo-500 to-emerald-400 rounded-full transition-all duration-500"
                style={{ width: `${stats.completionRate}%` }}
              />
            </div>
            <span className="text-sm font-bold text-brand-600 dark:text-brand-400 min-w-[40px] text-right">
              {stats.completionRate}%
            </span>
          </div>
        </div>

        {/* Recent Tasks Card */}
        {stats.recentTasks && stats.recentTasks.length > 0 && (
          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
            <div className="flex items-center space-x-2 border-b border-slate-100 dark:border-slate-800 pb-2">
              <History className="w-4 h-4 text-brand-500" />
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Recent Tasks
              </h4>
            </div>
            <div className="space-y-1.5">
              {stats.recentTasks.slice(0, 3).map((task) => (
                <div
                  key={task._id}
                  className="flex items-center justify-between text-xs p-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50 transition"
                >
                  <span className="truncate font-medium text-slate-800 dark:text-slate-200 max-w-[160px]">
                    {task.title}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {formatDateShort(task.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Statistics;
