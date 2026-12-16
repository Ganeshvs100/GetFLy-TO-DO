export const getTaskDueDateTime = (task) => {
  if (!task?.dueDate) return null;
  const datePart = new Date(task.dueDate).toISOString().slice(0, 10);
  const timePart = task.dueTime ? `${task.dueTime}:00` : '23:59:59';
  return new Date(`${datePart}T${timePart}`);
};

export const isTaskOverdue = (task) => {
  if (!task || task.status === 'Completed') return false;
  const due = getTaskDueDateTime(task);
  return due !== null && due < new Date();
};

export const isTaskUpcoming = (task) => {
  if (!task || task.status === 'Completed') return false;
  const due = getTaskDueDateTime(task);
  return due !== null && due >= new Date();
};

export const formatDueDate = (dueDate, dueTime) => {
  if (!dueDate) return 'No due date';
  const date = new Date(dueDate);
  const formattedDate = date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
  return dueTime ? `${formattedDate} at ${dueTime}` : formattedDate;
};

export const toDateInputValue = (dueDate) => {
  if (!dueDate) return '';
  return new Date(dueDate).toISOString().slice(0, 10);
};
