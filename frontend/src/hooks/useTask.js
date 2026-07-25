import { useContext } from 'react';
import { TaskContext } from '../context/TaskContext';

/**
 * Custom hook to consume TaskContext state and methods
 */
export const useTask = () => {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTask must be used within a TaskProvider');
  }
  return context;
};
