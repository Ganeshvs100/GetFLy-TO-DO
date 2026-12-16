import { Calendar, Clock, Pencil, Trash2, AlertTriangle, Check } from 'lucide-react';
import { formatDueDate, isTaskOverdue } from '../utils/taskHelpers';

const priorityBadgeClass = {
  High: 'badge-high',
  Medium: 'badge-medium',
  Low: 'badge-low',
};

export default function TaskCard({ task, onToggleComplete, onEdit, onDelete }) {
  const isCompleted = task.status === 'Completed';
  const overdue = isTaskOverdue(task);

  return (
    <div className={`task-card ${overdue ? 'overdue' : ''} ${isCompleted ? 'completed' : ''}`}>
      <div className="task-left">
        <button
          type="button"
          className={`task-check-btn ${isCompleted ? 'checked' : ''}`}
          onClick={() => onToggleComplete(task)}
          aria-label={`Mark "${task.title}" as ${isCompleted ? 'pending' : 'completed'}`}
          title={isCompleted ? 'Reopen task' : 'Mark as completed'}
        >
          {isCompleted && <Check size={14} strokeWidth={3} />}
        </button>

        <div className="task-body">
          <div className="task-title-row">
            <span className="task-title">{task.title}</span>
            <span className={`badge ${priorityBadgeClass[task.priority] || 'badge-medium'}`}>
              {task.priority}
            </span>
            <span
              className={`badge ${
                isCompleted ? 'badge-status-completed' : 'badge-status-pending'
              }`}
            >
              {task.status}
            </span>
            {overdue && (
              <span className="badge badge-overdue">
                <AlertTriangle size={11} style={{ marginRight: 4 }} />
                Overdue
              </span>
            )}
          </div>

          {task.description && <p className="task-description">{task.description}</p>}

          <div className="task-meta">
            <span className={`meta-item ${overdue ? 'overdue-text' : ''}`}>
              <Calendar size={14} />
              {formatDueDate(task.dueDate, task.dueTime)}
            </span>
            {task.dueTime && (
              <span className={`meta-item ${overdue ? 'overdue-text' : ''}`}>
                <Clock size={14} />
                {task.dueTime}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="task-actions">
        <button
          type="button"
          className="btn-icon"
          onClick={() => onEdit(task)}
          title="Edit task"
          aria-label={`Edit "${task.title}"`}
        >
          <Pencil size={15} />
        </button>
        <button
          type="button"
          className="btn-icon delete"
          onClick={() => onDelete(task)}
          title="Delete task"
          aria-label={`Delete "${task.title}"`}
        >
          <Trash2 size={15} />
        </button>
      </div>
    </div>
  );
}
