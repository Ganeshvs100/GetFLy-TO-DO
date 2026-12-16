import AppLayout from '../components/AppLayout';
import TaskWorkspace from '../components/TaskWorkspace';
import { useTasks } from '../hooks/useTasks';

export default function UpcomingTasks() {
  const {
    tasks,
    loading,
    query,
    setQuery,
    createTask,
    updateTask,
    toggleComplete,
    deleteTask,
  } = useTasks({ filter: 'upcoming', sort: 'dueDateAsc' });

  return (
    <AppLayout title="Upcoming Tasks">
      <div className="welcome-header">
        <div>
          <h2 className="welcome-title">Upcoming Tasks</h2>
          <p className="welcome-subtitle">
            Pending tasks with scheduled due dates coming up.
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
        showFilterTabs={false}
        showStatusFilter={false}
        emptyTitle="No upcoming tasks"
        emptyDescription="Tasks with future due dates will appear here."
      />
    </AppLayout>
  );
}
