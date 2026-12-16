const Task = require('../models/Task');

/**
 * Combines a task's dueDate and optional dueTime into a comparable Date object.
 * Tasks with a dueDate but no dueTime are treated as due at 23:59:59 of that date.
 */
const getTaskDueDateTime = (task) => {
  if (!task.dueDate) return null;
  const datePart = new Date(task.dueDate).toISOString().slice(0, 10);
  const timePart = task.dueTime ? `${task.dueTime}:00` : '23:59:59';
  return new Date(`${datePart}T${timePart}`);
};

const isOverdue = (task, now = new Date()) => {
  if (task.status !== 'Pending') return false;
  const due = getTaskDueDateTime(task);
  return due !== null && due < now;
};

const isUpcoming = (task, now = new Date()) => {
  if (task.status !== 'Pending') return false;
  const due = getTaskDueDateTime(task);
  return due !== null && due >= now;
};

/**
 * Verifies task existence and ensures the authenticated user owns the task.
 */
const findOwnedTask = async (taskId, userId, res) => {
  const task = await Task.findById(taskId);
  if (!task) {
    res.status(404);
    throw new Error('Task not found');
  }

  if (task.userId.toString() !== userId.toString()) {
    res.status(403);
    throw new Error('Not authorized to access or modify this task');
  }

  return task;
};

/**
 * @desc    Create a new task for the authenticated user
 * @route   POST /api/tasks
 * @access  Private
 */
const createTask = async (req, res, next) => {
  try {
    const { title, description, priority, dueDate, dueTime } = req.body;

    if (!title || !title.trim()) {
      res.status(400);
      throw new Error('Task title is required');
    }

    const task = await Task.create({
      userId: req.user._id, // Always derived from verified JWT
      title: title.trim(),
      description: description ? description.trim() : '',
      priority: priority || 'Medium',
      dueDate: dueDate || null,
      dueTime: dueTime || '',
      status: 'Pending',
    });

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      task,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all tasks belonging to the authenticated user with filters, search, sort & stats
 * @route   GET /api/tasks
 * @access  Private
 */
const getTasks = async (req, res, next) => {
  try {
    const { search, priority, status, filter, sort } = req.query;

    // Fetch all tasks owned by the authenticated user to compute accurate statistics
    const allUserTasks = await Task.find({ userId: req.user._id }).sort({ createdAt: -1 });
    const now = new Date();

    const stats = {
      total: allUserTasks.length,
      pending: 0,
      completed: 0,
      overdue: 0,
      upcoming: 0,
    };

    for (const task of allUserTasks) {
      if (task.status === 'Completed') {
        stats.completed += 1;
      } else {
        stats.pending += 1;
        if (isOverdue(task, now)) {
          stats.overdue += 1;
        } else if (isUpcoming(task, now)) {
          stats.upcoming += 1;
        }
      }
    }

    let filtered = allUserTasks;

    if (search && search.trim()) {
      const term = search.trim().toLowerCase();
      filtered = filtered.filter((t) => t.title.toLowerCase().includes(term));
    }

    if (priority && ['Low', 'Medium', 'High'].includes(priority)) {
      filtered = filtered.filter((t) => t.priority === priority);
    }

    if (status && ['Pending', 'Completed'].includes(status)) {
      filtered = filtered.filter((t) => t.status === status);
    }

    if (filter === 'pending') {
      filtered = filtered.filter((t) => t.status === 'Pending');
    } else if (filter === 'completed') {
      filtered = filtered.filter((t) => t.status === 'Completed');
    } else if (filter === 'overdue') {
      filtered = filtered.filter((t) => isOverdue(t, now));
    } else if (filter === 'upcoming') {
      filtered = filtered.filter((t) => isUpcoming(t, now));
    }

    if (sort === 'dueDateAsc') {
      filtered = [...filtered].sort((a, b) => {
        const da = getTaskDueDateTime(a);
        const db = getTaskDueDateTime(b);
        if (!da && !db) return 0;
        if (!da) return 1;
        if (!db) return -1;
        return da - db;
      });
    } else if (sort === 'dueDateDesc') {
      filtered = [...filtered].sort((a, b) => {
        const da = getTaskDueDateTime(a);
        const db = getTaskDueDateTime(b);
        if (!da && !db) return 0;
        if (!da) return 1;
        if (!db) return -1;
        return db - da;
      });
    } else if (sort === 'priority') {
      const weight = { High: 3, Medium: 2, Low: 1 };
      filtered = [...filtered].sort((a, b) => weight[b.priority] - weight[a.priority]);
    }

    res.status(200).json({
      success: true,
      count: filtered.length,
      stats,
      tasks: filtered,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a single task by ID (owner only)
 * @route   GET /api/tasks/:id
 * @access  Private
 */
const getTaskById = async (req, res, next) => {
  try {
    const task = await findOwnedTask(req.params.id, req.user._id, res);
    res.status(200).json({
      success: true,
      task,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a task (owner only)
 * @route   PUT /api/tasks/:id
 * @access  Private
 */
const updateTask = async (req, res, next) => {
  try {
    const task = await findOwnedTask(req.params.id, req.user._id, res);

    const { title, description, priority, dueDate, dueTime, status } = req.body;

    if (title !== undefined) {
      if (!title.trim()) {
        res.status(400);
        throw new Error('Task title cannot be empty');
      }
      task.title = title.trim();
    }

    if (description !== undefined) task.description = description.trim();
    if (priority !== undefined) task.priority = priority;
    if (dueDate !== undefined) task.dueDate = dueDate || null;
    if (dueTime !== undefined) task.dueTime = dueTime || '';
    if (status !== undefined) task.status = status;

    const updatedTask = await task.save();

    res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      task: updatedTask,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Toggle or set task completion status (owner only)
 * @route   PATCH /api/tasks/:id/complete
 * @access  Private
 */
const toggleTaskComplete = async (req, res, next) => {
  try {
    const task = await findOwnedTask(req.params.id, req.user._id, res);

    if (req.body && req.body.status && ['Pending', 'Completed'].includes(req.body.status)) {
      task.status = req.body.status;
    } else {
      task.status = task.status === 'Completed' ? 'Pending' : 'Completed';
    }

    const updatedTask = await task.save();

    res.status(200).json({
      success: true,
      message:
        updatedTask.status === 'Completed'
          ? 'Task marked as completed'
          : 'Task reopened',
      task: updatedTask,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a task (owner only)
 * @route   DELETE /api/tasks/:id
 * @access  Private
 */
const deleteTask = async (req, res, next) => {
  try {
    const task = await findOwnedTask(req.params.id, req.user._id, res);
    await task.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully',
      id: req.params.id,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  toggleTaskComplete,
  deleteTask,
};
