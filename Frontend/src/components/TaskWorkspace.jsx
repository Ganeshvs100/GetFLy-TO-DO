import { useState } from 'react';
import {
  Search,
  Plus,
  ClipboardList,
  RotateCcw,
  Flag,
  ListFilter,
  ArrowUpDown,
} from 'lucide-react';
import TaskCard from './TaskCard';
import TaskModal from './TaskModal';
import ConfirmModal from './ConfirmModal';
import CustomSelect from './CustomSelect';
import { useToast } from '../context/ToastContext';

const PRIORITY_OPTIONS = [
  { value: '', label: 'All Priorities' },
  { value: 'High', label: 'High Priority', dotColor: '#dc2626' },
  { value: 'Medium', label: 'Medium Priority', dotColor: '#d97706' },
  { value: 'Low', label: 'Low Priority', dotColor: '#4f46e5' },
];

const STATUS_OPTIONS = [
  { value: '', label: 'All Statuses' },
  { value: 'Pending', label: 'Pending', dotColor: '#d97706' },
  { value: 'Completed', label: 'Completed', dotColor: '#16a34a' },
];

const SORT_OPTIONS = [
  { value: 'dueDateAsc', label: 'Due Date (Earliest)' },
  { value: 'dueDateDesc', label: 'Due Date (Latest)' },
  { value: 'priority', label: 'Priority (High to Low)' },
  { value: 'newest', label: 'Recently Created' },
];

const FILTER_TABS = [
  { key: 'all', label: 'All Tasks', statKey: 'total' },
  { key: 'pending', label: 'Pending', statKey: 'pending' },
  { key: 'completed', label: 'Completed', statKey: 'completed' },
  { key: 'overdue', label: 'Overdue', statKey: 'overdue' },
  { key: 'upcoming', label: 'Upcoming', statKey: 'upcoming' },
];

export default function TaskWorkspace({
  tasks,
  stats,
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

  const hasActiveFilters = Boolean(
    query.search.trim() || query.priority || query.status || (showFilterTabs && query.filter !== 'all')
  );

  const clearFilters = () => {
    setQuery((prev) => ({
      ...prev,
      search: '',
      priority: '',
      status: '',
      ...(showFilterTabs ? { filter: 'all' } : {}),
    }));
  };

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
                <span>{tab.label}</span>
                {stats && (
                  <span className="filter-tab-count">{stats[tab.statKey] ?? 0}</span>
                )}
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

          <CustomSelect
            ariaLabel="Filter by priority"
            icon={Flag}
            value={query.priority}
            options={PRIORITY_OPTIONS}
            onChange={(val) => setQuery((prev) => ({ ...prev, priority: val }))}
          />

          {showStatusFilter && (
            <CustomSelect
              ariaLabel="Filter by status"
              icon={ListFilter}
              value={query.status}
              options={STATUS_OPTIONS}
              onChange={(val) => setQuery((prev) => ({ ...prev, status: val }))}
            />
          )}

          <CustomSelect
            ariaLabel="Sort tasks"
            icon={ArrowUpDown}
            value={query.sort}
            options={SORT_OPTIONS}
            onChange={(val) => setQuery((prev) => ({ ...prev, sort: val }))}
          />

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
          <div className="empty-icon-ring">
            <ClipboardList size={28} />
          </div>
          <h3>{emptyTitle}</h3>
          <p>{emptyDescription}</p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 18 }}>
            {hasActiveFilters && (
              <button type="button" className="btn btn-secondary" onClick={clearFilters}>
                <RotateCcw size={16} />
                <span>Clear Filters</span>
              </button>
            )}
            {allowCreate && (
              <button type="button" className="btn btn-primary" onClick={openCreateModal}>
                <Plus size={18} />
                <span>Create New Task</span>
              </button>
            )}
          </div>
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
