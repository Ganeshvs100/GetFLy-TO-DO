import { useState } from 'react';
import { Search, Plus, ClipboardList } from 'lucide-react';
import TaskCard from './TaskCard';
import TaskModal from './TaskModal';
import ConfirmModal from './ConfirmModal';
import { useToast } from '../context/ToastContext';

const FILTER_TABS = [
  { key: 'all', label: 'All Tasks' },
  { key: 'pending', label: 'Pending' },
  { key: 'completed', label: 'Completed' },
  { key: 'overdue', label: 'Overdue' },
  { key: 'upcoming', label: 'Upcoming' },
];

export default function TaskWorkspace({
  tasks,
  loading,
  query,
  setQuery,
  onCreateTask,
  onUpdateTask,
  onToggleComplete,
  onDeleteTask,
  showFilterTabs = true,
  showStatusFilter = true,
  allowCreate = true,
  emptyTitle = 'No tasks found',
  emptyDescription = 'Create a new task or adjust your filters to get started.',
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [saving, setSaving] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const { showToast } = useToast();

  const openCreateModal = () => {
    setEditingTask(null);
    setModalOpen(true);
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  const handleSave = async (payload) => {
    setSaving(true);
    try {
      if (editingTask) {
        await onUpdateTask(editingTask._id, payload);
      } else {
        await onCreateTask(payload);
      }
      setModalOpen(false);
      setEditingTask(null);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save task', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!taskToDelete) return;
    setDeleting(true);
    try {
      await onDeleteTask(taskToDelete._id);
      setTaskToDelete(null);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete task', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <div className="toolbar-card">
        {showFilterTabs && (
          <div className="filter-tabs">
            {FILTER_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                className={`filter-tab ${query.filter === tab.key ? 'active' : ''}`}
                onClick={() => setQuery((prev) => ({ ...prev, filter: tab.key }))}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}

        <div className="controls-row">
          <div className="search-box">
            <Search size={16} className="search-icon" />
            <input
              type="text"
              className="search-input"
              placeholder="Search tasks by title..."
              value={query.search}
              onChange={(e) => setQuery((prev) => ({ ...prev, search: e.target.value }))}
            />
          </div>

          <select
            className="select-input"
            aria-label="Filter by priority"
            value={query.priority}
            onChange={(e) => setQuery((prev) => ({ ...prev, priority: e.target.value }))}
          >
            <option value="">All Priorities</option>
            <option value="High">High Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="Low">Low Priority</option>
          </select>

          {showStatusFilter && (
            <select
              className="select-input"
              aria-label="Filter by status"
              value={query.status}
              onChange={(e) => setQuery((prev) => ({ ...prev, status: e.target.value }))}
            >
              <option value="">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Completed">Completed</option>
            </select>
          )}

          <select
            className="select-input"
            aria-label="Sort tasks"
            value={query.sort}
            onChange={(e) => setQuery((prev) => ({ ...prev, sort: e.target.value }))}
          >
            <option value="dueDateAsc">Due Date (Earliest)</option>
            <option value="dueDateDesc">Due Date (Latest)</option>
            <option value="priority">Priority (High to Low)</option>
            <option value="newest">Recently Created</option>
          </select>

          {allowCreate && (
            <button type="button" className="btn btn-primary" onClick={openCreateModal}>
              <Plus size={18} />
              <span>Add Task</span>
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="state-card">
          <div className="spinner" />
          <p>Loading your tasks...</p>
        </div>
      ) : tasks.length === 0 ? (
        <div className="state-card">
          <ClipboardList size={42} color="#94a3b8" style={{ margin: '0 auto' }} />
          <h3>{emptyTitle}</h3>
          <p>{emptyDescription}</p>
          {allowCreate && (
            <button
              type="button"
              className="btn btn-primary"
              style={{ marginTop: 16 }}
              onClick={openCreateModal}
            >
              <Plus size={18} />
              <span>Create Your First Task</span>
            </button>
          )}
        </div>
      ) : (
        <div className="task-list">
          {tasks.map((task) => (
            <TaskCard
              key={task._id}
              task={task}
              onToggleComplete={onToggleComplete}
              onEdit={openEditModal}
              onDelete={setTaskToDelete}
            />
          ))}
        </div>
      )}

      <TaskModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSave}
        taskToEdit={editingTask}
        saving={saving}
      />

      <ConfirmModal
        isOpen={Boolean(taskToDelete)}
        title="Delete Task"
        message={`Are you sure you want to delete "${taskToDelete?.title}"? This action cannot be undone.`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setTaskToDelete(null)}
        loading={deleting}
      />
    </>
  );
}
