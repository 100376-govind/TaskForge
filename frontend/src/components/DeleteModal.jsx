import React, { useState } from 'react';
import { useTask } from '../hooks/useTask';
import { AlertTriangle, Trash2, X } from 'lucide-react';

const DeleteModal = () => {
  const { isDeleteModalOpen, taskToDelete, closeDeleteModal, deleteTask } = useTask();
  const [deleting, setDeleting] = useState(false);

  if (!isDeleteModalOpen || !taskToDelete) return null;

  const handleConfirmDelete = async () => {
    setDeleting(true);
    await deleteTask(taskToDelete._id);
    setDeleting(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
      <div className="fixed inset-0" onClick={closeDeleteModal} />

      <div className="relative w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl z-10 overflow-hidden p-6 space-y-4 text-center">
        <button
          onClick={closeDeleteModal}
          className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="w-14 h-14 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center mx-auto">
          <AlertTriangle className="w-7 h-7" />
        </div>

        <div className="space-y-1">
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Delete Task</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto">
            Are you sure you want to delete <span className="font-semibold text-slate-800 dark:text-slate-200">"{taskToDelete.title}"</span>? This action cannot be undone.
          </p>
        </div>

        <div className="pt-2 flex items-center justify-center space-x-3">
          <button
            onClick={closeDeleteModal}
            className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-xl transition"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirmDelete}
            disabled={deleting}
            className="flex items-center space-x-2 px-5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-semibold rounded-xl text-sm shadow-md transition disabled:opacity-50"
          >
            {deleting ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Trash2 className="w-4 h-4" />
            )}
            <span>Delete Permanently</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteModal;
