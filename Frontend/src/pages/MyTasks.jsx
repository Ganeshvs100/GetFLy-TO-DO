import AppLayout from '../components/AppLayout';
import TaskWorkspace from '../components/TaskWorkspace';
import { useTasks } from '../hooks/useTasks';

export default function MyTasks() {
  const {
    tasks,
    loading,
    query,
    setQuery,
    createTask,
    updateTask,
    toggleComplete,
    deleteTask,
  } = useTasks({ filter: 'all', sort: 'dueDateAsc' });

  return (
    <AppLayout title="My Tasks">
      <div className="welcome-header">
        <div>
          <h2 className="welcome-title">My Tasks</h2>
          <p className="welcome-subtitle">
            Create, search, filter, and manage all of your personal tasks.
          </p>
        </div>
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
