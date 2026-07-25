import React from 'react';
import { NavLink } from 'react-router-dom';
import { useTask } from '../hooks/useTask';
import {
  LayoutDashboard,
  User,
  ListTodo,
  Clock,
  PlayCircle,
  CheckCircle2,
  AlertTriangle,
  Tag,
  RotateCcw
} from 'lucide-react';

const Sidebar = ({ isOpen, closeSidebar }) => {
  const { filters, updateFilters, resetFilters, stats } = useTask();

  const navLinks = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/profile', label: 'Profile Settings', icon: User },
  ];

  const statusFilters = [
    { id: 'all', label: 'All Tasks', icon: ListTodo, count: stats.totalTasks, color: 'text-slate-400' },
    { id: 'pending', label: 'Pending', icon: Clock, count: stats.pendingTasks, color: 'text-amber-500' },
    { id: 'in-progress', label: 'In Progress', icon: PlayCircle, count: stats.inProgressTasks, color: 'text-blue-500' },
    { id: 'completed', label: 'Completed', icon: CheckCircle2, count: stats.completedTasks, color: 'text-emerald-500' },
  ];

  const priorityFilters = [
    { id: 'all', label: 'All Priorities' },
    { id: 'high', label: 'High Priority', badgeColor: 'bg-rose-500' },
    { id: 'medium', label: 'Medium Priority', badgeColor: 'bg-amber-500' },
    { id: 'low', label: 'Low Priority', badgeColor: 'bg-emerald-500' },
  ];

  return (
    <>
      {/* Mobile Drawer Backdrop Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-40 lg:hidden"
          onClick={closeSidebar}
        />
      )}

      <aside
        className={`fixed lg:static top-[61px] bottom-0 left-0 z-40 w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="space-y-6 overflow-y-auto pr-1">
          {/* Main Pages Navigation */}
          <div>
            <h3 className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2 px-2">
              Navigation
            </h3>
            <nav className="space-y-1">
              {navLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    onClick={() => {
                      if (window.innerWidth < 1024) closeSidebar();
                    }}
                    className={({ isActive }) =>
                      `flex items-center space-x-2.5 px-3 py-2 rounded-xl text-sm font-medium transition ${
                        isActive
                          ? 'bg-brand-500/10 text-brand-600 dark:text-brand-400 font-semibold'
                          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4" />
                    <span>{link.label}</span>
                  </NavLink>
                );
              })}
            </nav>
          </div>

          {/* Task Status Filters */}
          <div>
            <h3 className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2 px-2">
              Task Status
            </h3>
            <div className="space-y-1">
              {statusFilters.map((item) => {
                const Icon = item.icon;
                const isActive = filters.status === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      updateFilters({ status: item.id });
                      if (window.innerWidth < 1024) closeSidebar();
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium transition ${
                      isActive
                        ? 'bg-brand-500 text-white font-semibold shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <div className="flex items-center space-x-2.5">
                      <Icon className={`w-4 h-4 ${isActive ? 'text-white' : item.color}`} />
                      <span>{item.label}</span>
                    </div>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${
                        isActive ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {item.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Priority Filters */}
          <div>
            <h3 className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2 px-2 flex items-center justify-between">
              <span>Priority</span>
              <AlertTriangle className="w-3.5 h-3.5 text-slate-400" />
            </h3>
            <div className="space-y-1">
              {priorityFilters.map((item) => {
                const isActive = filters.priority === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      updateFilters({ priority: item.id });
                      if (window.innerWidth < 1024) closeSidebar();
                    }}
                    className={`w-full flex items-center space-x-2.5 px-3 py-2 rounded-xl text-sm transition ${
                      isActive
                        ? 'bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-white font-semibold'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    {item.badgeColor && <span className={`w-2.5 h-2.5 rounded-full ${item.badgeColor}`} />}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Category Filters */}
          {stats.categories && stats.categories.length > 0 && (
            <div>
              <h3 className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2 px-2 flex items-center justify-between">
                <span>Categories</span>
                <Tag className="w-3.5 h-3.5 text-slate-400" />
              </h3>
              <div className="flex flex-wrap gap-1.5 px-1">
                <button
                  onClick={() => updateFilters({ category: 'all' })}
                  className={`text-xs px-2.5 py-1 rounded-lg transition ${
                    filters.category === 'all'
                      ? 'bg-brand-500 text-white font-medium'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  All
                </button>
                {stats.categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => updateFilters({ category: cat })}
                    className={`text-xs px-2.5 py-1 rounded-lg transition ${
                      filters.category === cat
                        ? 'bg-brand-500 text-white font-medium'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Reset Filters Footer */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
          <button
            onClick={resetFilters}
            className="w-full flex items-center justify-center space-x-2 py-2 text-xs font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60 rounded-xl transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset All Filters</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
