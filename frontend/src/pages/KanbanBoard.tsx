import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, Plus, Edit, Trash2, Calendar, FileDown, 
  Search, SlidersHorizontal, Loader, AlertTriangle, AlertCircle 
} from 'lucide-react';
import API from '../services/api';
import { Modal } from '../components/Modal';

interface Task {
  id: number;
  project_id: number;
  title: string;
  description: string | null;
  priority: 'Low' | 'Medium' | 'High';
  status: 'Todo' | 'In Progress' | 'Done';
  due_date: string;
  created_at: string;
}

interface ProjectDetails {
  id: number;
  name: string;
  description: string | null;
  status: string;
  start_date: string;
  end_date: string;
  tasks: Task[];
}

export const KanbanBoard: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  
  const [project, setProject] = useState<ProjectDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [sortByDate, setSortByDate] = useState<'asc' | 'desc' | 'none'>('none');

  // Task Modal State
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [targetColumn, setTargetColumn] = useState<'Todo' | 'In Progress' | 'Done'>('Todo');
  const [taskFormData, setTaskFormData] = useState({
    title: '',
    description: '',
    priority: 'Medium',
    status: 'Todo',
    due_date: '',
  });
  const [taskSubmitLoading, setTaskSubmitLoading] = useState(false);
  const [taskFormError, setTaskFormError] = useState<string | null>(null);

  const fetchProjectDetails = async () => {
    try {
      const res = await API.get(`/api/projects/${projectId}`);
      setProject(res.data);
      setError(null);
    } catch (err: any) {
      console.error(err);
      setError('Project details could not be retrieved.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjectDetails();
  }, [projectId]);

  // --- Drag and Drop Handlers ---
  const handleDragStart = (e: React.DragEvent, taskId: number) => {
    e.dataTransfer.setData('text/plain', taskId.toString());
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault(); // Required to allow dropping
  };

  const handleDrop = async (e: React.DragEvent, targetStatus: 'Todo' | 'In Progress' | 'Done') => {
    e.preventDefault();
    const taskIdStr = e.dataTransfer.getData('text/plain');
    if (!taskIdStr) return;
    const taskId = parseInt(taskIdStr, 10);

    // Optimistically update frontend UI
    if (!project) return;
    
    // Find task
    const taskIndex = project.tasks.findIndex(t => t.id === taskId);
    if (taskIndex === -1 || project.tasks[taskIndex].status === targetStatus) return;
    
    const originalStatus = project.tasks[taskIndex].status;
    const updatedTasks = [...project.tasks];
    updatedTasks[taskIndex] = { ...updatedTasks[taskIndex], status: targetStatus };
    setProject({ ...project, tasks: updatedTasks });

    try {
      // API call to update status
      await API.put(`/api/tasks/${taskId}/status`, { status: targetStatus });
    } catch (err) {
      console.error('Failed to update status on server:', err);
      // Revert if error
      const revertedTasks = [...project.tasks];
      revertedTasks[taskIndex] = { ...revertedTasks[taskIndex], status: originalStatus };
      setProject({ ...project, tasks: revertedTasks });
      alert('Failed to update task status on the server. Please try again.');
    }
  };

  // --- Task CRUD operations ---
  const handleOpenCreateTaskModal = (column: 'Todo' | 'In Progress' | 'Done') => {
    setEditingTask(null);
    setTargetColumn(column);
    setTaskFormData({
      title: '',
      description: '',
      priority: 'Medium',
      status: column,
      due_date: new Date().toISOString().split('T')[0],
    });
    setTaskFormError(null);
    setIsTaskModalOpen(true);
  };

  const handleOpenEditTaskModal = (task: Task) => {
    setEditingTask(task);
    setTaskFormData({
      title: task.title,
      description: task.description || '',
      priority: task.priority,
      status: task.status,
      due_date: task.due_date,
    });
    setTaskFormError(null);
    setIsTaskModalOpen(true);
  };

  const handleTaskFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setTaskFormData({ ...taskFormData, [e.target.name]: e.target.value });
    setTaskFormError(null);
  };

  const handleTaskFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskFormData.title || !taskFormData.due_date) {
      setTaskFormError('Please enter a task title and due date.');
      return;
    }

    setTaskSubmitLoading(true);
    try {
      if (editingTask) {
        // Edit task
        await API.put(`/api/tasks/${editingTask.id}`, taskFormData);
      } else {
        // Create task
        await API.post(`/api/projects/${projectId}/tasks`, taskFormData);
      }
      setIsTaskModalOpen(false);
      fetchProjectDetails();
    } catch (err: any) {
      console.error(err);
      setTaskFormError(err.response?.data?.detail || 'Failed to save task settings.');
    } finally {
      setTaskSubmitLoading(false);
    }
  };

  const handleDeleteTask = async (id: number, title: string) => {
    if (!window.confirm(`Are you sure you want to delete task "${title}"?`)) {
      return;
    }

    try {
      await API.delete(`/api/tasks/${id}`);
      fetchProjectDetails();
    } catch (err) {
      console.error(err);
      alert('Failed to delete task.');
    }
  };

  // --- Export Tasks to CSV (Scoped to Project) ---
  const handleExportCSV = () => {
    if (!project || project.tasks.length === 0) {
      alert('No tasks in this project workspace to export.');
      return;
    }

    // Generate CSV contents
    const headers = ['Task ID', 'Title', 'Description', 'Priority', 'Status', 'Due Date'];
    const rows = project.tasks.map(t => [
      t.id,
      t.title,
      t.description || '',
      t.priority,
      t.status,
      t.due_date
    ]);

    const csvContent = [headers, ...rows]
      .map(row => row.map(val => `"${val.toString().replace(/"/g, '""')}"`).join(','))
      .join('\n');

    // Create file trigger download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `taskflow_${project.name.toLowerCase().replace(/\s+/g, '_')}_tasks.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // --- Filter and Sort tasks ---
  const getFilteredTasks = (status: 'Todo' | 'In Progress' | 'Done') => {
    if (!project) return [];
    
    let filtered = project.tasks.filter(t => t.status === status);

    // Search query filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(t => 
        t.title.toLowerCase().includes(query) || 
        (t.description && t.description.toLowerCase().includes(query))
      );
    }

    // Priority filter
    if (priorityFilter !== 'All') {
      filtered = filtered.filter(t => t.priority === priorityFilter);
    }

    // Date sorting
    if (sortByDate === 'asc') {
      filtered.sort((a, b) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime());
    } else if (sortByDate === 'desc') {
      filtered.sort((a, b) => new Date(b.due_date).getTime() - new Date(a.due_date).getTime());
    }

    return filtered;
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High': return 'bg-rose-500/10 text-rose-500 border-rose-500/20';
      case 'Medium': return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
      default: return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString(undefined, { 
      month: 'short', 
      day: 'numeric' 
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <div className="flex flex-col items-center gap-3">
          <Loader className="w-10 h-10 text-purple-600 animate-spin" />
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Synchronizing task files...</p>
        </div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <div className="text-center max-w-md p-6 bg-rose-500/5 border border-rose-500/10 rounded-2xl">
          <AlertTriangle className="w-10 h-10 text-rose-500 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">Error Loading Board</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">{error || 'Project not found.'}</p>
          <button 
            onClick={() => navigate('/projects')}
            className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-sm font-semibold mx-auto transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Projects</span>
          </button>
        </div>
      </div>
    );
  }

  const columns: Array<{ id: 'Todo' | 'In Progress' | 'Done'; title: string; color: string }> = [
    { id: 'Todo', title: 'To Do', color: 'border-t-slate-400' },
    { id: 'In Progress', title: 'In Progress', color: 'border-t-indigo-500' },
    { id: 'Done', title: 'Completed', color: 'border-t-emerald-500' },
  ];

  // Calculate project statistics
  const totalTasks = project.tasks.length;
  const completedTasks = project.tasks.filter(t => t.status === 'Done').length;
  const progressPercent = totalTasks === 0 ? (project.status === 'Completed' ? 100 : 0) : Math.round((completedTasks / totalTasks) * 100);

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto h-[calc(100vh-6rem)] flex flex-col">
      
      {/* Top Header details */}
      <div className="flex flex-col md:flex-row justify-between items-start gap-4">
        <div className="space-y-1">
          <button
            onClick={() => navigate('/projects')}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Project Directory</span>
          </button>
          <h1 className="text-xl md:text-2xl font-extrabold text-slate-900 dark:text-white m-0 tracking-tight">
            {project.name}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 m-0 max-w-xl line-clamp-1">
            {project.description || 'No description provided.'}
          </p>
        </div>

        {/* Progress Bar & Download button */}
        <div className="flex items-center gap-3 shrink-0 w-full md:w-auto">
          <div className="flex-1 md:flex-initial bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl px-4 py-2.5 flex items-center gap-4 text-xs font-semibold">
            <div className="text-slate-600 dark:text-slate-300">
              <span className="block text-slate-400">Board Progress</span>
              <span>{progressPercent}% ({completedTasks}/{totalTasks})</span>
            </div>
            <div className="w-24 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-purple-600 to-indigo-500 rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          <button
            onClick={handleExportCSV}
            className="p-3 text-slate-600 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl hover:shadow-sm transition-all"
            title="Export tasks to CSV"
          >
            <FileDown className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Filter and Search controls */}
      <div className="flex flex-col sm:flex-row gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 rounded-2xl shadow-sm">
        
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-450 dark:text-slate-600" />
          <input
            type="text"
            placeholder="Search tasks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-650 focus:outline-none text-xs font-medium"
          />
        </div>

        {/* Priority Filter */}
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-slate-400 hidden sm:inline" />
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-700 dark:text-slate-350 focus:outline-none text-xs font-semibold"
          >
            <option value="All">All Priorities</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>

          {/* Date Sort */}
          <select
            value={sortByDate}
            onChange={(e) => setSortByDate(e.target.value as any)}
            className="px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-700 dark:text-slate-350 focus:outline-none text-xs font-semibold"
          >
            <option value="none">Sort: Custom</option>
            <option value="asc">Due Date: Ascending</option>
            <option value="desc">Due Date: Descending</option>
          </select>
        </div>

      </div>

      {/* Board workspace columns */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-5 overflow-hidden">
        {columns.map((col) => {
          const colTasks = getFilteredTasks(col.id);
          return (
            <div
              key={col.id}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, col.id)}
              className="bg-slate-50/70 border border-slate-200 dark:bg-slate-950/20 dark:border-slate-800 rounded-3xl p-4 flex flex-col h-full overflow-hidden"
            >
              {/* Column Header */}
              <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-250/25 dark:border-slate-800">
                <div className="flex items-center gap-2.5">
                  <span className={`w-2 h-2 rounded-full ${col.id === 'Todo' ? 'bg-slate-450' : col.id === 'In Progress' ? 'bg-indigo-500' : 'bg-emerald-500'}`} />
                  <span className="font-bold text-sm text-slate-800 dark:text-slate-200">{col.title}</span>
                  <span className="text-xs bg-slate-200 dark:bg-slate-800 px-2 py-0.5 rounded-full font-bold text-slate-500 dark:text-slate-400">
                    {colTasks.length}
                  </span>
                </div>
                
                {/* Create button */}
                <button
                  onClick={() => handleOpenCreateTaskModal(col.id)}
                  className="p-1 text-slate-500 hover:text-purple-600 dark:hover:text-purple-400 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-lg transition-all"
                  title={`Add task to ${col.title}`}
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Tasks container */}
              <div className="flex-1 overflow-y-auto space-y-3 pr-1 scrollbar-thin">
                {colTasks.length === 0 ? (
                  <div className="h-24 flex items-center justify-center border-2 border-dashed border-slate-200 dark:border-slate-800/80 rounded-2xl text-center text-xs text-slate-450 dark:text-slate-600 p-4">
                    Drag tasks here or click '+' to create
                  </div>
                ) : (
                  colTasks.map((task) => (
                    <div
                      key={task.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, task.id)}
                      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm hover:shadow-md cursor-grab active:cursor-grabbing hover:border-slate-350 dark:hover:border-slate-700 transition-all flex flex-col justify-between gap-3 group"
                    >
                      <div>
                        {/* Title & Priority */}
                        <div className="flex items-start justify-between gap-3">
                          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full border ${getPriorityColor(task.priority)}`}>
                            {task.priority}
                          </span>
                          
                          {/* Task Actions */}
                          <div className="opacity-0 group-hover:opacity-100 flex items-center gap-0.5 transition-opacity duration-150">
                            <button
                              onClick={() => handleOpenEditTaskModal(task)}
                              className="p-1 text-slate-400 hover:text-purple-600 dark:hover:text-purple-400 rounded-md hover:bg-slate-100 dark:hover:bg-slate-850"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteTask(task.id, task.title)}
                              className="p-1 text-slate-400 hover:text-rose-500 dark:hover:text-rose-400 rounded-md hover:bg-slate-100 dark:hover:bg-slate-850"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <h4 className="text-sm font-bold text-slate-850 dark:text-slate-100 m-0 mt-1 leading-snug tracking-tight break-words">
                          {task.title}
                        </h4>
                        
                        {task.description && (
                          <p className="text-xs text-slate-450 dark:text-slate-450 mt-1.5 line-clamp-2 leading-relaxed">
                            {task.description}
                          </p>
                        )}
                      </div>

                      {/* Due date footer */}
                      <div className="flex items-center gap-1.5 text-[10px] text-slate-400 dark:text-slate-500 pt-2.5 border-t border-slate-100 dark:border-slate-850">
                        <Calendar className="w-3 h-3" />
                        <span>Due {formatDate(task.due_date)}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Edit Task Modal */}
      <Modal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        title={editingTask ? 'Edit Task Settings' : `Create Task in ${targetColumn}`}
      >
        <form onSubmit={handleTaskFormSubmit} className="space-y-4">
          {taskFormError && (
            <div className="flex items-start gap-3 p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-500 text-sm">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{taskFormError}</span>
            </div>
          )}

          {/* Title */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
              Task Title
            </label>
            <input
              type="text"
              name="title"
              value={taskFormData.title}
              onChange={handleTaskFormChange}
              placeholder="e.g. Implement API route validations"
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-650 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all text-sm"
              maxLength={150}
              required
            />
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
              Description
            </label>
            <textarea
              name="description"
              value={taskFormData.description}
              onChange={handleTaskFormChange}
              placeholder="Detail the requirements and tasks required..."
              rows={3}
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-650 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all text-sm"
            />
          </div>

          {/* Due date */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
              Due Date
            </label>
            <input
              type="date"
              name="due_date"
              value={taskFormData.due_date}
              onChange={handleTaskFormChange}
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:border-purple-500 transition-all text-sm"
              required
            />
          </div>

          {/* Priority & Status */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                Priority
              </label>
              <select
                name="priority"
                value={taskFormData.priority}
                onChange={handleTaskFormChange}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:border-purple-500 transition-all text-sm"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                Status Column
              </label>
              <select
                name="status"
                value={taskFormData.status}
                onChange={handleTaskFormChange}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:border-purple-500 transition-all text-sm"
              >
                <option value="Todo">To Do</option>
                <option value="In Progress">In Progress</option>
                <option value="Done">Completed</option>
              </select>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setIsTaskModalOpen(false)}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-sm font-semibold transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={taskSubmitLoading}
              className="flex items-center justify-center gap-2 px-5 py-2 bg-gradient-to-r from-purple-600 to-indigo-500 hover:from-purple-500 hover:to-indigo-400 text-white rounded-xl text-sm font-semibold transition-colors disabled:opacity-50"
            >
              {taskSubmitLoading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <span>Save Task</span>
              )}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
