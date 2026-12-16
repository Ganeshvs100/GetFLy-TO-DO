import {
  ListTodo,
  Clock,
  CheckCircle2,
  AlertTriangle,
  CalendarClock,
} from 'lucide-react';
import AppLayout from '../components/AppLayout';
import StatsCard from '../components/StatsCard';
import TaskWorkspace from '../components/TaskWorkspace';
import { useAuth } from '../context/AuthContext';
import { useTasks } from '../hooks/useTasks';

export default function Dashboard() {
  const { user } = useAuth();
  const {
    tasks,
    stats,
    loading,
    query,
    setQuery,
    createTask,
    updateTask,
    toggleComplete,
    deleteTask,
  } = useTasks({ filter: 'all', sort: 'dueDateAsc' });

  const setFilter = (filterKey) => {
    setQuery((prev) => ({ ...prev, filter: filterKey }));
  };

  return (
    <AppLayout title="Dashboard">
      <div className="welcome-header">
        <div>
          <h2 className="welcome-title">Welcome back, {user?.name || 'User'}</h2>
          <p className="welcome-subtitle">
            Here is an overview of your personal tasks and upcoming deadlines.
          </p>
        </div>
      </div>

      <div className="stats-grid">
        <StatsCard
          label="Total Tasks"
          value={stats.total}
          icon={ListTodo}
          variant="total"
          active={query.filter === 'all'}
          onClick={() => setFilter('all')}
        />
        <StatsCard
          label="Pending"
          value={stats.pending}
          icon={Clock}
          variant="pending"
          active={query.filter === 'pending'}
          onClick={() => setFilter('pending')}
        />
        <StatsCard
          label="Completed"
          value={stats.completed}
          icon={CheckCircle2}
          variant="completed"
          active={query.filter === 'completed'}
          onClick={() => setFilter('completed')}
        />
        <StatsCard
          label="Overdue"
          value={stats.overdue}
          icon={AlertTriangle}
          variant="overdue"
          active={query.filter === 'overdue'}
          onClick={() => setFilter('overdue')}
        />
        <StatsCard
          label="Upcoming"
          value={stats.upcoming}
          icon={CalendarClock}
          variant="upcoming"
          active={query.filter === 'upcoming'}
          onClick={() => setFilter('upcoming')}
        />
      </div>

      <TaskWorkspace
        tasks={tasks}
        loading={loading}
        query={query}
        setQuery={setQuery}
        onCreateTask={createTask}
        onUpdateTask={updateTask}
        onToggleComplete={toggleComplete}
        onDeleteTask={deleteTask}
      />
    </AppLayout>
  );
}
