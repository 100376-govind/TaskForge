import API from './api';

/**
 * Task Management Service calls
 */
export const taskService = {
  /**
   * Fetch filtered and sorted task list
   */
  getTasks: async (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.status && filters.status !== 'all') params.append('status', filters.status);
    if (filters.priority && filters.priority !== 'all') params.append('priority', filters.priority);
    if (filters.category && filters.category !== 'all') params.append('category', filters.category);
    if (filters.search) params.append('search', filters.search);
    if (filters.sortBy) params.append('sortBy', filters.sortBy);

    const response = await API.get(`/tasks?${params.toString()}`);
    return response.data;
  },

  /**
   * Fetch single task details by ID
   */
  getTaskById: async (id) => {
    const response = await API.get(`/tasks/${id}`);
    return response.data;
  },

  /**
   * Create a new task item
   */
  createTask: async (taskData) => {
    const response = await API.post('/tasks', taskData);
    return response.data;
  },

  /**
   * Update an existing task item
   */
  updateTask: async (id, taskData) => {
    const response = await API.put(`/tasks/${id}`, taskData);
    return response.data;
  },

  /**
   * Delete task by ID
   */
  deleteTask: async (id) => {
    const response = await API.delete(`/tasks/${id}`);
    return response.data;
  },

  /**
   * Fetch task statistics for dashboard counters
   */
  getTaskStats: async () => {
    const response = await API.get('/tasks/stats');
    return response.data;
  },
};
