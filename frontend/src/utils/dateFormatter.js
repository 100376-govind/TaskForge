/**
 * Date Formatting Utility Functions
 */

/**
 * Format ISO date string into readable short format (e.g., "Jul 25")
 */
export const formatDateShort = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(date);
};

/**
 * Format ISO date string into standard date format (e.g., "Jul 25, 2026")
 */
export const formatDateFull = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(date);
};

/**
 * Check if a given due date is overdue
 */
export const isOverdue = (dueDateString, status) => {
  if (!dueDateString || status === 'completed') return false;
  const dueDate = new Date(dueDateString);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return dueDate < today;
};

/**
 * Format HTML input date string (YYYY-MM-DD)
 */
export const toInputDateFormat = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return '';
  return date.toISOString().split('T')[0];
};
