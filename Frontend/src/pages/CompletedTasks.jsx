import AppLayout from '../components/AppLayout';
import TaskWorkspace from '../components/TaskWorkspace';
import { useTasks } from '../hooks/useTasks';

export default function CompletedTasks() {
  const {
    tasks,
    loading,
    query,
    setQuery,
    createTask,
    updateTask,
    toggleComplete,
    deleteTask,
  } = useTasks({ filter: 'completed', sort: 'newest' });

  return (
    <AppLayout title="Completed Tasks">
      <div className="welcome-header">
        <div>
          <h2 className="welcome-title">Completed Tasks</h2>
          <p className="welcome-subtitle">
            Review finished work or uncheck a task to reopen it.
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
        allowCreate={false}
        emptyTitle="No completed tasks yet"
        emptyDescription="Completed tasks will appear here once you check them off."
      />
    </AppLayout>
  );
}
