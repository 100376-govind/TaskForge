import React, { createContext, useState, useEffect, useCallback, useContext } from 'react';
import { taskService } from '../services/taskService';
import { AuthContext } from './AuthContext';
import toast from 'react-hot-toast';

export const TaskContext = createContext();

export const TaskProvider = ({ children }) => {
  const { isAuthenticated } = useContext(AuthContext);

  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0,
    inProgressTasks: 0,
    highPriorityTasks: 0,
    completionRate: 0,
    categories: ['General'],
  });

  const [loading, setLoading] = useState(false);

  // Modal Control States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentTaskToEdit, setCurrentTaskToEdit] = useState(null);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  // Filters State
  const [filters, setFilters] = useState({
    status: 'all',
    priority: 'all',
    category: 'all',
    search: '',
    sortBy: 'newest',
  });

  const fetchTasks = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const data = await taskService.getTasks(filters);
      if (data.success) {
        setTasks(data.tasks);
      }
    } catch (error) {
      console.error('Error loading tasks:', error);
      toast.error('Failed to load tasks.');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, filters]);

  const fetchStats = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const data = await taskService.getTaskStats();
      if (data.success) {
        setStats(data.stats);
      }
    } catch (error) {
      console.error('Error loading task statistics:', error);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchTasks();
      fetchStats();
    } else {
      setTasks([]);
    }
  }, [isAuthenticated, fetchTasks, fetchStats]);

  const updateFilters = (newFilters) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  };

  const resetFilters = () => {
    setFilters({
      status: 'all',
      priority: 'all',
      category: 'all',
      search: '',
      sortBy: 'newest',
    });
  };

  const createTask = async (taskData) => {
    try {
      const data = await taskService.createTask(taskData);
      if (data.success) {
        toast.success('Task created successfully! 🎉');
        fetchTasks();
        fetchStats();
        closeModal();
        return { success: true };
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to create task';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const updateTask = async (id, taskData) => {
    try {
      const data = await taskService.updateTask(id, taskData);
      if (data.success) {
        toast.success('Task updated!');
        fetchTasks();
        fetchStats();
        closeModal();
        return { success: true };
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to update task';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const deleteTask = async (id) => {
    try {
      const data = await taskService.deleteTask(id);
      if (data.success) {
        toast.success('Task deleted successfully!');
        fetchTasks();
        fetchStats();
        closeDeleteModal();
        return { success: true };
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to delete task';
      toast.error(message);
      return { success: false, error: message };
    }
  };

  const toggleTaskStatus = async (task) => {
    const nextStatus = task.status === 'completed' ? 'pending' : 'completed';
    try {
      setTasks((prev) =>
        prev.map((t) => (t._id === task._id ? { ...t, status: nextStatus } : t))
      );

      const data = await taskService.updateTask(task._id, { status: nextStatus });
      if (data.success) {
        toast.success(
          nextStatus === 'completed' ? 'Task completed! 🥳' : 'Task status reset to pending'
        );
        fetchStats();
      }
    } catch (error) {
      toast.error('Failed to update task status');
      fetchTasks();
    }
  };

  // Task Modal Handlers
  const openCreateModal = () => {
    setCurrentTaskToEdit(null);
    setIsModalOpen(true);
  };

  const openEditModal = (task) => {
    setCurrentTaskToEdit(task);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setCurrentTaskToEdit(null);
  };

  // Delete Modal Handlers
  const openDeleteModal = (task) => {
    setTaskToDelete(task);
    setIsDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setTaskToDelete(null);
  };

  return (
    <TaskContext.Provider
      value={{
        tasks,
        stats,
        loading,
        filters,
        isModalOpen,
        currentTaskToEdit,
        isDeleteModalOpen,
        taskToDelete,
        updateFilters,
        resetFilters,
        fetchTasks,
        fetchStats,
        createTask,
        updateTask,
        deleteTask,
        toggleTaskStatus,
        openCreateModal,
        openEditModal,
        closeModal,
        openDeleteModal,
        closeDeleteModal,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
};
