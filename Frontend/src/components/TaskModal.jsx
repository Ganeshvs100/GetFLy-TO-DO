import { useState, useEffect } from 'react';
import { X, Flag } from 'lucide-react';
import { toDateInputValue } from '../utils/taskHelpers';
import CustomSelect from './CustomSelect';

const MODAL_PRIORITY_OPTIONS = [
  { value: 'Low', label: 'Low Priority', dotColor: '#4f46e5' },
  { value: 'Medium', label: 'Medium Priority', dotColor: '#d97706' },
  { value: 'High', label: 'High Priority', dotColor: '#dc2626' },
];

const initialForm = {
  title: '',
  description: '',
  priority: 'Medium',
  dueDate: '',
  dueTime: '',
};

export default function TaskModal({ isOpen, onClose, onSave, taskToEdit, saving }) {
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');

  useEffect(() => {
    if (taskToEdit) {
      setForm({
        title: taskToEdit.title || '',
        description: taskToEdit.description || '',
        priority: taskToEdit.priority || 'Medium',
        dueDate: toDateInputValue(taskToEdit.dueDate),
        dueTime: taskToEdit.dueTime || '',
      });
    } else {
      setForm(initialForm);
    }
    setError('');
  }, [taskToEdit, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError('Task title is required.');
      return;
    }
    setError('');
    onSave({
      title: form.title.trim(),
      description: form.description.trim(),
      priority: form.priority,
      dueDate: form.dueDate || null,
      dueTime: form.dueTime || '',
    });
  };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true">
      <div className="modal-card">
        <div className="modal-header">
          <h2>{taskToEdit ? 'Edit Task' : 'Create New Task'}</h2>
          <button type="button" className="btn-icon" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && <div className="alert-error">{error}</div>}

            <div className="form-group">
              <label className="form-label" htmlFor="task-title">
                Title <span style={{ color: 'var(--danger-600)' }}>*</span>
              </label>
              <input
                id="task-title"
                name="title"
                type="text"
                className="form-control"
                placeholder="e.g., Prepare internship progress report"
                value={form.title}
                onChange={handleChange}
                maxLength={150}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="task-desc">
                Description
              </label>
              <textarea
                id="task-desc"
                name="description"
                rows={3}
                className="form-control"
                placeholder="Add details or notes about this task..."
                value={form.description}
                onChange={handleChange}
                maxLength={1000}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Priority</label>
              <CustomSelect
                ariaLabel="Task priority"
                icon={Flag}
                fullWidth
                value={form.priority}
                options={MODAL_PRIORITY_OPTIONS}
                onChange={(val) => setForm((prev) => ({ ...prev, priority: val }))}
              />
            </div>

            <div className="form-row">
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="task-due-date">
                  Due Date
                </label>
                <input
                  id="task-due-date"
                  name="dueDate"
                  type="date"
                  className="form-control"
                  value={form.dueDate}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="task-due-time">
                  Due Time
                </label>
                <input
                  id="task-due-time"
                  name="dueTime"
                  type="time"
                  className="form-control"
                  value={form.dueTime}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : taskToEdit ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
