import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../hooks/useAuth';
import { taskService } from '../services/api';
import { 
  LogOut, Plus, Edit2, Trash2, CheckCircle, Clock, 
  ChevronLeft, ChevronRight, User, AlertCircle, Loader, Filter
} from 'lucide-react';
import Notification from '../components/Notification';

const Dashboard = () => {
  const { user, logout } = useAuth();
  
  // Tasks state
  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, pages: 1 });
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState(null);

  // Modal State (Create / Edit)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentTask, setCurrentTask] = useState(null); // null for create, task object for edit
  const [taskForm, setTaskForm] = useState({ title: '', description: '', status: 'pending' });
  const [submitting, setSubmitting] = useState(false);

  // Fetch Tasks
  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: 6, // 6 items per page for better UI layout
      };
      if (statusFilter) {
        params.status = statusFilter;
      }
      const response = await taskService.getAll(params);
      setTasks(response.data);
      if (response.pagination) {
        setPagination(response.pagination);
      }
    } catch (error) {
      console.error(error);
      setNotification({
        type: 'error',
        message: error.response?.data?.error || 'Failed to fetch tasks',
      });
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // Handle Form Change
  const handleFormChange = (e) => {
    setTaskForm({ ...taskForm, [e.target.name]: e.target.value });
  };

  // Open Create Modal
  const openCreateModal = () => {
    setCurrentTask(null);
    setTaskForm({ title: '', description: '', status: 'pending' });
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const openEditModal = (task) => {
    setCurrentTask(task);
    setTaskForm({
      title: task.title,
      description: task.description || '',
      status: task.status,
    });
    setIsModalOpen(true);
  };

  // Submit Task Form (Create or Update)
  const handleTaskSubmit = async (e) => {
    e.preventDefault();
    if (!taskForm.title.trim()) {
      setNotification({ type: 'error', message: 'Task title is required' });
      return;
    }

    setSubmitting(true);
    try {
      if (currentTask) {
        // Update
        const response = await taskService.update(currentTask._id, taskForm);
        setNotification({ type: 'success', message: 'Task updated successfully!' });
        
        // Optimistic UI update or refresh
        fetchTasks();
      } else {
        // Create
        await taskService.create(taskForm);
        setNotification({ type: 'success', message: 'Task created successfully!' });
        setPage(1); // Go back to first page to see new task
        fetchTasks();
      }
      setIsModalOpen(false);
    } catch (error) {
      setNotification({
        type: 'error',
        message: error.response?.data?.error || 'Failed to save task',
      });
    } finally {
      setSubmitting(false);
    }
  };

  // Delete Task
  const handleDeleteTask = async (id) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;

    try {
      await taskService.delete(id);
      setNotification({ type: 'success', message: 'Task deleted successfully!' });
      
      // If we deleted the last task on current page, go back a page
      if (tasks.length === 1 && page > 1) {
        setPage(page - 1);
      } else {
        fetchTasks();
      }
    } catch (error) {
      setNotification({
        type: 'error',
        message: error.response?.data?.error || 'Failed to delete task',
      });
    }
  };

  // Toggle Task Status directly
  const handleToggleStatus = async (task) => {
    const newStatus = task.status === 'completed' ? 'pending' : 'completed';
    try {
      await taskService.update(task._id, { status: newStatus });
      setNotification({
        type: 'success',
        message: `Task marked as ${newStatus}`,
      });
      fetchTasks();
    } catch (error) {
      setNotification({
        type: 'error',
        message: error.response?.data?.error || 'Failed to update task status',
      });
    }
  };

  // Calculated helper values
  const totalTasksCount = pagination.total;

  return (
    <div className="min-h-screen bg-slate-950 pb-12 relative overflow-hidden">
      {/* Background radial glows */}
      <div className="absolute top-[-10%] right-[-10%] w-[60%] h-[60%] rounded-full bg-brand-900/10 blur-[130px] animate-pulse-glow" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[60%] h-[60%] rounded-full bg-emerald-900/10 blur-[130px] animate-pulse-glow" />

      {/* Top Navbar */}
      <nav className="glass border-b border-slate-800/60 sticky top-0 z-40 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2">
              <span className="text-2xl font-extrabold bg-gradient-to-r from-brand-400 to-sky-400 bg-clip-text text-transparent">
                TaskSphere
              </span>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex flex-col text-right">
                <span className="text-sm font-semibold text-slate-200">{user?.name}</span>
                <span className="text-xs text-slate-400 flex items-center justify-end gap-1">
                  {user?.email}
                  <span className={`px-1.5 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider ${
                    user?.role === 'admin' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' : 'bg-brand-500/20 text-brand-400 border border-brand-500/30'
                  }`}>
                    {user?.role}
                  </span>
                </span>
              </div>
              
              <button 
                onClick={logout}
                className="p-2.5 rounded-xl border border-slate-800 bg-slate-900/40 hover:bg-slate-900 hover:border-slate-700 text-slate-400 hover:text-slate-200 transition-all cursor-pointer"
                title="Log Out"
              >
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Dashboard Panel */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 relative z-10">
        
        {/* Header summary cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="glass rounded-2xl p-6 flex items-center justify-between shadow-lg">
            <div>
              <p className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Total Tasks</p>
              <h3 className="text-3xl font-extrabold text-white mt-1">{totalTasksCount}</h3>
            </div>
            <div className="p-3 bg-brand-500/10 border border-brand-500/20 rounded-xl text-brand-400">
              <Filter className="h-6 w-6" />
            </div>
          </div>

          <div className="glass rounded-2xl p-6 flex items-center justify-between shadow-lg">
            <div>
              <p className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Pending</p>
              <h3 className="text-3xl font-extrabold text-white mt-1">
                {statusFilter === 'pending' ? totalTasksCount : 'Active'}
              </h3>
            </div>
            <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-400">
              <Clock className="h-6 w-6" />
            </div>
          </div>

          <div className="glass rounded-2xl p-6 flex items-center justify-between shadow-lg">
            <div>
              <p className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Completed</p>
              <h3 className="text-3xl font-extrabold text-white mt-1">
                {statusFilter === 'completed' ? totalTasksCount : 'Done'}
              </h3>
            </div>
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400">
              <CheckCircle className="h-6 w-6" />
            </div>
          </div>
        </div>

        {/* Dashboard Actions Bar */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900/30 p-4 border border-slate-800/40 rounded-2xl mb-8">
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => { setStatusFilter(''); setPage(1); }}
              className={`px-4 py-2 text-sm font-medium rounded-xl border transition-all cursor-pointer ${
                statusFilter === '' 
                  ? 'bg-brand-600 border-brand-500 text-white shadow-lg shadow-brand-500/20' 
                  : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
              }`}
            >
              All Tasks
            </button>
            <button
              onClick={() => { setStatusFilter('pending'); setPage(1); }}
              className={`px-4 py-2 text-sm font-medium rounded-xl border transition-all cursor-pointer ${
                statusFilter === 'pending' 
                  ? 'bg-brand-600 border-brand-500 text-white shadow-lg shadow-brand-500/20' 
                  : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
              }`}
            >
              Pending
            </button>
            <button
              onClick={() => { setStatusFilter('completed'); setPage(1); }}
              className={`px-4 py-2 text-sm font-medium rounded-xl border transition-all cursor-pointer ${
                statusFilter === 'completed' 
                  ? 'bg-brand-600 border-brand-500 text-white shadow-lg shadow-brand-500/20' 
                  : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
              }`}
            >
              Completed
            </button>
          </div>

          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-brand-600 to-sky-600 hover:from-brand-500 hover:to-sky-500 text-white text-sm font-semibold rounded-xl shadow-lg hover:shadow-brand-500/25 transition-all cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add Task
          </button>
        </div>

        {/* Tasks Content List */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="glass rounded-2xl p-6 border border-slate-800/40 animate-pulse">
                <div className="h-5 w-2/3 bg-slate-800 rounded mb-4" />
                <div className="h-4 w-full bg-slate-800 rounded mb-2" />
                <div className="h-4 w-5/6 bg-slate-800 rounded mb-6" />
                <div className="flex justify-between items-center border-t border-slate-850 pt-4">
                  <div className="h-6 w-20 bg-slate-800 rounded" />
                  <div className="h-8 w-16 bg-slate-800 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : tasks.length === 0 ? (
          <div className="glass rounded-2xl p-12 text-center border border-slate-800/40">
            <div className="p-4 bg-slate-900/60 rounded-full w-fit mx-auto text-slate-500 mb-4 border border-slate-850">
              <AlertCircle className="h-8 w-8" />
            </div>
            <h4 className="text-lg font-semibold text-white">No tasks found</h4>
            <p className="text-sm text-slate-400 mt-1">Get started by creating your first task.</p>
            <button
              onClick={openCreateModal}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 border border-brand-500/30 bg-brand-500/10 text-brand-400 rounded-xl text-sm font-semibold hover:bg-brand-500/20 transition-all cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Add Task
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tasks.map((task) => (
              <div 
                key={task._id} 
                className={`glass rounded-2xl p-6 flex flex-col justify-between shadow-lg transition-all duration-300 hover:-translate-y-1 hover:border-slate-700/60 border ${
                  task.status === 'completed' ? 'border-emerald-500/20 bg-emerald-950/5' : 'border-slate-800/60'
                }`}
              >
                <div>
                  <div className="flex justify-between items-start gap-3 mb-3">
                    <h4 
                      onClick={() => handleToggleStatus(task)}
                      className={`text-base font-bold text-slate-100 cursor-pointer hover:text-brand-400 transition-colors line-clamp-1 ${
                        task.status === 'completed' ? 'line-through text-slate-500 decoration-slate-600' : ''
                      }`}
                      title="Click to toggle status"
                    >
                      {task.title}
                    </h4>
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                      task.status === 'completed' 
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                        : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                    }`}>
                      {task.status}
                    </span>
                  </div>
                  
                  <p className={`text-sm text-slate-400 mb-6 line-clamp-3 leading-relaxed ${
                    task.status === 'completed' ? 'text-slate-500/80' : ''
                  }`}>
                    {task.description || 'No description provided.'}
                  </p>
                </div>

                <div className="flex flex-col gap-3 border-t border-slate-800/60 pt-4 mt-auto">
                  {/* Admin specific owner badge */}
                  {user?.role === 'admin' && task.userId && (
                    <div className="flex items-center gap-1.5 text-xs text-rose-400/90 font-medium bg-rose-500/5 px-2 py-1 rounded-lg border border-rose-500/10 w-fit">
                      <User className="h-3 w-3" />
                      <span>Owner: {task.userId.name || 'Unknown'}</span>
                    </div>
                  )}

                  <div className="flex justify-between items-center">
                    <span className="text-[11px] text-slate-500">
                      {new Date(task.createdAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openEditModal(task)}
                        disabled={user?.role !== 'admin' && task.userId?._id && task.userId._id !== user.id}
                        className="p-2 rounded-lg bg-slate-900/60 border border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                        title="Edit Task"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteTask(task._id)}
                        className="p-2 rounded-lg bg-slate-900/60 border border-slate-800 text-slate-400 hover:text-rose-400 hover:bg-rose-950/20 transition-all cursor-pointer"
                        title="Delete Task"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination controls */}
        {pagination.pages > 1 && (
          <div className="flex justify-between items-center mt-10 bg-slate-900/30 px-6 py-4 border border-slate-800/40 rounded-2xl">
            <span className="text-xs text-slate-400">
              Showing page {pagination.page} of {pagination.pages} ({pagination.total} tasks total)
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage(page - 1)}
                disabled={page === 1}
                className="p-2 rounded-xl border border-slate-800 bg-slate-900/40 hover:bg-slate-900 hover:border-slate-700 text-slate-400 hover:text-slate-200 disabled:opacity-40 disabled:hover:bg-slate-900/40 disabled:cursor-not-allowed transition-all cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => setPage(page + 1)}
                disabled={page === pagination.pages}
                className="p-2 rounded-xl border border-slate-800 bg-slate-900/40 hover:bg-slate-900 hover:border-slate-700 text-slate-400 hover:text-slate-200 disabled:opacity-40 disabled:hover:bg-slate-900/40 disabled:cursor-not-allowed transition-all cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Task Creation & Modification Modal Overlay */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm transition-all duration-300">
          <div className="glass-premium w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl relative">
            <div className="px-6 py-4 border-b border-slate-850 flex justify-between items-center">
              <h3 className="text-lg font-bold text-white">
                {currentTask ? 'Modify Task' : 'Register New Task'}
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-200 transition-colors text-sm font-semibold"
              >
                Cancel
              </button>
            </div>
            
            <form onSubmit={handleTaskSubmit} className="p-6 space-y-5">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Task Title
                </label>
                <input
                  type="text"
                  name="title"
                  value={taskForm.title}
                  onChange={handleFormChange}
                  placeholder="Task title (e.g. Finish backend implementation)"
                  className="block w-full px-3.5 py-3 border border-slate-800 rounded-xl bg-slate-950/60 placeholder-slate-650 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent text-sm text-slate-100 transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Detailed Description
                </label>
                <textarea
                  name="description"
                  value={taskForm.description}
                  onChange={handleFormChange}
                  placeholder="Enter details about this task..."
                  rows={4}
                  className="block w-full px-3.5 py-3 border border-slate-800 rounded-xl bg-slate-950/60 placeholder-slate-650 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent text-sm text-slate-100 transition-all resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Current Status
                </label>
                <select
                  name="status"
                  value={taskForm.status}
                  onChange={handleFormChange}
                  className="block w-full px-3.5 py-3 border border-slate-800 rounded-xl bg-slate-950/60 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent text-sm transition-all appearance-none cursor-pointer text-slate-300"
                >
                  <option value="pending">Pending</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              <div className="flex gap-3 pt-3 border-t border-slate-850 justify-end">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-slate-850 hover:border-slate-700 text-slate-400 hover:text-slate-200 text-sm font-semibold transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 bg-gradient-to-r from-brand-600 to-sky-600 hover:from-brand-500 hover:to-sky-500 text-white text-sm font-semibold rounded-xl shadow-lg hover:shadow-brand-500/20 active:scale-[0.98] transition-all flex items-center gap-2 cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <Loader className="h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    'Save Task'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Floating notifications */}
      {notification && (
        <Notification
          type={notification.type}
          message={notification.message}
          onClose={() => setNotification(null)}
        />
      )}
    </div>
  );
};

export default Dashboard;
