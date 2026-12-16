import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';

const defaultStats = {
  total: 0,
  pending: 0,
  completed: 0,
  overdue: 0,
  upcoming: 0,
};

export function useTasks(initialQuery = {}) {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(defaultStats);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState({
    search: '',
    priority: '',
    status: '',
    filter: 'all',
    sort: 'dueDateAsc',
    ...initialQuery,
  });

  const { showToast } = useToast();

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (query.search.trim()) params.search = query.search.trim();
      if (query.priority) params.priority = query.priority;
      if (query.status) params.status = query.status;
      if (query.filter && query.filter !== 'all') params.filter = query.filter;
      if (query.sort) params.sort = query.sort;

      const { data } = await api.get('/tasks', { params });
      setTasks(data.tasks || []);
      setStats(data.stats || defaultStats);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load tasks', 'error');
    } finally {
      setLoading(false);
    }
  }, [query, showToast]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const createTask = async (payload) => {
    const { data } = await api.post('/tasks', payload);
    showToast('Task created successfully');
    await fetchTasks();
    return data.task;
  };

  const updateTask = async (id, payload) => {
    const { data } = await api.put(`/tasks/${id}`, payload);
    showToast('Task updated successfully');
    await fetchTasks();
    return data.task;
  };

  const toggleComplete = async (task) => {
    try {
      const { data } = await api.patch(`/tasks/${task._id}/complete`);
      showToast(
        data.task.status === 'Completed' ? 'Task marked as completed' : 'Task reopened'
      );
      await fetchTasks();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not update task status', 'error');
    }
  };

  const deleteTask = async (id) => {
    await api.delete(`/tasks/${id}`);
    showToast('Task deleted successfully');
    await fetchTasks();
  };

  return {
    tasks,
    stats,
    loading,
    query,
    setQuery,
    fetchTasks,
    createTask,
    updateTask,
    toggleComplete,
    deleteTask,
  };
}
