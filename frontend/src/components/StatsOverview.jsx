import React from 'react';
import { useTask } from '../context/TaskContext';
import { ListTodo, CheckCircle2, Clock, Flame, TrendingUp } from 'lucide-react';

const StatsOverview = () => {
  const { stats } = useTask();

  const cards = [
    {
      title: 'Total Tasks',
      value: stats.totalTasks,
      icon: ListTodo,
      gradient: 'from-blue-500/20 to-indigo-500/10',
      borderColor: 'border-blue-500/30',
      iconColor: 'text-blue-400',
    },
    {
      title: 'In Progress',
      value: stats.inProgressTasks,
      icon: Clock,
      gradient: 'from-amber-500/20 to-orange-500/10',
      borderColor: 'border-amber-500/30',
      iconColor: 'text-amber-400',
    },
    {
      title: 'Completed',
      value: stats.completedTasks,
      icon: CheckCircle2,
      gradient: 'from-emerald-500/20 to-teal-500/10',
      borderColor: 'border-emerald-500/30',
      iconColor: 'text-emerald-400',
    },
    {
      title: 'High Priority',
      value: stats.highPriorityTasks,
      icon: Flame,
      gradient: 'from-rose-500/20 to-pink-500/10',
      borderColor: 'border-rose-500/30',
      iconColor: 'text-rose-400',
    },
  ];

  return (
    <div className="space-y-4 mb-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={idx}
              className={`p-4 rounded-2xl glass-card border ${card.borderColor} bg-gradient-to-br ${card.gradient} transition transform hover:-translate-y-1`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  {card.title}
                </span>
                <div className={`p-2 rounded-xl bg-slate-900/60 ${card.iconColor}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-3 flex items-baseline justify-between">
                <span className="text-2xl lg:text-3xl font-extrabold text-white">
                  {card.value}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Completion Progress Bar */}
      <div className="glass-card p-4 rounded-2xl border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-3 w-full sm:w-auto">
          <div className="p-2 rounded-xl bg-brand-500/20 text-brand-400">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-slate-200">Overall Completion Rate</h4>
            <p className="text-xs text-slate-400">
              {stats.completedTasks} of {stats.totalTasks} tasks completed
            </p>
          </div>
        </div>

        <div className="w-full sm:w-64 flex items-center space-x-3">
          <div className="flex-1 h-3 bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-700/50">
            <div
              className="h-full bg-gradient-to-r from-brand-500 via-indigo-500 to-emerald-400 rounded-full transition-all duration-500"
              style={{ width: `${stats.completionRate}%` }}
            />
          </div>
          <span className="text-sm font-bold text-brand-400 min-w-[40px] text-right">
            {stats.completionRate}%
          </span>
        </div>
      </div>
    </div>
  );
};

export default StatsOverview;
