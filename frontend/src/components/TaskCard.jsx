import React, { useState } from 'react';
import { useTask } from '../hooks/useTask';
import { formatDateShort, isOverdue } from '../utils/dateFormatter';
import {
  CheckCircle2,
  Circle,
  Clock,
  Calendar,
  Tag,
  Edit2,
  Trash2,
  PlayCircle
} from 'lucide-react';

const TaskCard = ({ task }) => {
  const { toggleTaskStatus, openEditModal, openDeleteModal, updateTask } = useTask();
  const [showStatusMenu, setShowStatusMenu] = useState(false);

  const priorityStyles = {
    high: 'bg-rose-500/10 text-rose-500 border-rose-500/30',
    medium: 'bg-amber-500/10 text-amber-500 border-amber-500/30',
    low: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30',
  };

  const statusStyles = {
    completed: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/30',
    'in-progress': 'text-blue-500 bg-blue-500/10 border-blue-500/30',
    pending: 'text-amber-500 bg-amber-500/10 border-amber-500/30',
  };

  const handleStatusChange = async (newStatus) => {
    setShowStatusMenu(false);
    await updateTask(task._id, { status: newStatus });
  };

  const overdue = isOverdue(task.dueDate, task.status);

  return (
    <div
      className={`bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 transition-all duration-200 hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-lg flex flex-col justify-between ${
        task.status === 'completed' ? 'opacity-75 bg-slate-50 dark:bg-slate-900/40' : ''
      }`}
    >
      <div>
        {/* Card Header Badges */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center space-x-2.5">
            <button
              onClick={() => toggleTaskStatus(task)}
              className="text-slate-400 hover:text-brand-500 transition flex-shrink-0"
              title={task.status === 'completed' ? 'Mark as Pending' : 'Mark as Completed'}
            >
              {task.status === 'completed' ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-500 fill-emerald-500/10" />
              ) : (
                <Circle className="w-5 h-5 text-slate-400 hover:text-brand-500" />
              )}
            </button>

            <span
              className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold border ${
                priorityStyles[task.priority] || priorityStyles.medium
              }`}
            >
              {task.priority.toUpperCase()}
            </span>
          </div>

          {/* Quick Status Dropdown Menu */}
          <div className="relative">
            <button
              onClick={() => setShowStatusMenu(!showStatusMenu)}
              className={`text-[11px] px-2.5 py-1 rounded-lg font-medium border flex items-center space-x-1 capitalize transition ${
                statusStyles[task.status] || statusStyles.pending
              }`}
            >
              <span>{task.status.replace('-', ' ')}</span>
            </button>

            {showStatusMenu && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowStatusMenu(false)} />
                <div className="absolute right-0 mt-1 w-36 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl z-20 py-1 text-xs">
                  <button
                    onClick={() => handleStatusChange('pending')}
                    className="w-full text-left px-3 py-1.5 text-amber-500 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center space-x-2"
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span>Pending</span>
                  </button>
                  <button
                    onClick={() => handleStatusChange('in-progress')}
                    className="w-full text-left px-3 py-1.5 text-blue-500 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center space-x-2"
                  >
                    <PlayCircle className="w-3.5 h-3.5" />
                    <span>In Progress</span>
                  </button>
                  <button
                    onClick={() => handleStatusChange('completed')}
                    className="w-full text-left px-3 py-1.5 text-emerald-500 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center space-x-2"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Completed</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Title and Description */}
        <div className="space-y-1.5 mb-4">
          <h3
            className={`font-semibold text-slate-900 dark:text-slate-100 leading-snug line-clamp-2 ${
              task.status === 'completed' ? 'line-through text-slate-400 dark:text-slate-500' : ''
            }`}
          >
            {task.title}
          </h3>
          {task.description && (
            <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-3 leading-relaxed">
              {task.description}
            </p>
          )}
        </div>
      </div>

      {/* Card Footer: Category, Due Date, Edit & Delete Triggers */}
      <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mt-auto">
        <div className="flex items-center space-x-2.5 overflow-hidden">
          {task.category && (
            <span className="flex items-center space-x-1 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-700 dark:text-slate-300 font-medium truncate">
              <Tag className="w-3 h-3 text-slate-400" />
              <span>{task.category}</span>
            </span>
          )}

          {task.dueDate && (
            <span
              className={`flex items-center space-x-1 font-medium ${
                overdue ? 'text-rose-500 font-bold' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Calendar className="w-3 h-3" />
              <span>{formatDateShort(task.dueDate)}</span>
              {overdue && <span className="text-[10px] text-rose-500">(Overdue)</span>}
            </span>
          )}
        </div>

        <div className="flex items-center space-x-1 ml-2">
          <button
            onClick={() => openEditModal(task)}
            className="p-1.5 text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition"
            title="Edit Task"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => openDeleteModal(task)}
            className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-lg transition"
            title="Delete Task"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
