import React, { useState } from 'react';
import { useTask } from '../hooks/useTask';
import TaskForm from './TaskForm';
import { X, Plus, Edit3 } from 'lucide-react';

const TaskModal = () => {
  const { isModalOpen, currentTaskToEdit, closeModal, createTask, updateTask } = useTask();
  const [submitting, setSubmitting] = useState(false);

  if (!isModalOpen) return null;

  const handleSubmit = async (formData) => {
    setSubmitting(true);
    if (currentTaskToEdit) {
      await updateTask(currentTaskToEdit._id, formData);
    } else {
      await createTask(formData);
    }
    setSubmitting(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
      <div className="fixed inset-0" onClick={closeModal} />

      <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl z-10 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-400">
              {currentTaskToEdit ? <Edit3 className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              {currentTaskToEdit ? 'Edit Task Details' : 'Create New Task'}
            </h2>
          </div>
          <button
            onClick={closeModal}
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form Container */}
        <div className="p-6">
          <TaskForm
            initialData={currentTaskToEdit}
            onSubmit={handleSubmit}
            onCancel={closeModal}
            submitting={submitting}
          />
        </div>
      </div>
    </div>
  );
};

export default TaskModal;
