import React, { useState, useEffect } from 'react';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, 
  PieChart, Pie, Cell, BarChart, Bar 
} from 'recharts';
import { BarChart3, TrendingUp, CheckCircle, ListTodo, AlertTriangle, Loader, RefreshCw } from 'lucide-react';
import API from '../services/api';

interface AnalyticsData {
  summary: {
    total_projects: number;
    total_tasks: number;
    completed_tasks: number;
    pending_tasks: number;
    overdue_tasks: number;
  };
  monthly_tasks: Array<{ month: string; completed: number }>;
  status_distribution: Array<{ status: string; count: number }>;
  priority_distribution: Array<{ priority: string; count: number }>;
  project_progress: Array<{ project_id: number; project_name: string; status: string; progress_percentage: number }>;
}

export const Analytics: React.FC = () => {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalytics = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await API.get('/api/analytics');
      setData(res.data);
    } catch (err) {
      console.error(err);
      setError('Could not retrieve workspace analytics. Please verify your connection.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <div className="flex flex-col items-center gap-3">
          <Loader className="w-10 h-10 text-purple-600 animate-spin" />
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Generating performance reports...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <div className="text-center max-w-md p-6 bg-rose-500/5 border border-rose-500/10 rounded-2xl">
          <AlertTriangle className="w-10 h-10 text-rose-500 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">Error Loading Analytics</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">{error}</p>
          <button 
            onClick={fetchAnalytics}
            className="flex items-center gap-2 px-4 py-2 bg-rose-500 hover:bg-rose-600 text-white rounded-xl text-sm font-semibold mx-auto transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Try Again</span>
          </button>
        </div>
      </div>
    );
  }

  // Colors mapping for charts
  const STATUS_COLORS = {
    'Todo': '#64748b',       // Slate
    'In Progress': '#6366f1', // Indigo
    'Done': '#10b981',        // Emerald
  };

  const PRIORITY_COLORS = {
    'Low': '#10b981',         // Emerald
    'Medium': '#f59e0b',      // Amber
    'High': '#ef4444',        // Rose
  };

  // Safe formatting for Pie Chart values
  const statusChartData = data.status_distribution.map(item => ({
    name: item.status,
    value: item.count,
    color: STATUS_COLORS[item.status as keyof typeof STATUS_COLORS] || '#a855f7'
  })).filter(item => item.value > 0);

  const priorityChartData = data.priority_distribution.map(item => ({
    name: item.priority,
    value: item.count,
    color: PRIORITY_COLORS[item.priority as keyof typeof PRIORITY_COLORS] || '#a855f7'
  }));

  return (
    <div className="p-6 space-y-8 max-w-7xl mx-auto">
      
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-950 dark:text-white tracking-tight m-0">Performance Analytics</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5 font-medium">Visual statistics for tasks and project progress</p>
        </div>
        <button
          onClick={fetchAnalytics}
          className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 dark:bg-slate-900 dark:border-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-sm font-semibold hover:shadow-sm transition-all"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-purple-500/10 border border-purple-500/20 text-purple-500 rounded-2xl">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">Completed Tasks</span>
            <span className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1 block">
              {data.summary.completed_tasks} / {data.summary.total_tasks}
            </span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 text-indigo-500 rounded-2xl">
            <ListTodo className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">Pending Tasks</span>
            <span className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1 block">
              {data.summary.pending_tasks}
            </span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-2xl">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">Overdue Items</span>
            <span className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1 block">
              {data.summary.overdue_tasks}
            </span>
          </div>
        </div>
      </div>

      {/* Chart Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Chart 1: Tasks Completed Per Month */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col h-[22rem]">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-purple-500" />
            <h3 className="text-sm font-bold text-slate-850 dark:text-slate-200 m-0">Task Completion Timeline</h3>
          </div>
          <div className="flex-1 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.monthly_tasks} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:hidden" />
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" className="hidden dark:block" />
                <XAxis dataKey="month" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" allowDecimals={false} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(15, 23, 42, 0.9)', 
                    border: 'none', 
                    borderRadius: '12px',
                    color: '#fff' 
                  }} 
                />
                <Area type="monotone" dataKey="completed" name="Completed Tasks" stroke="#8b5cf6" strokeWidth={2} fillOpacity={1} fill="url(#colorCompleted)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Task Status Distribution */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col h-[22rem]">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="w-5 h-5 text-indigo-500" />
            <h3 className="text-sm font-bold text-slate-850 dark:text-slate-200 m-0">Task Distribution by Status</h3>
          </div>
          <div className="flex-1 w-full text-xs flex flex-col md:flex-row items-center justify-center gap-6">
            {statusChartData.length === 0 ? (
              <p className="text-slate-450 dark:text-slate-500 font-medium py-10">No tasks in your workspaces to analyze</p>
            ) : (
              <>
                <div className="flex-1 h-full w-full max-h-[14rem]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={statusChartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {statusChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'rgba(15, 23, 42, 0.9)', 
                          border: 'none', 
                          borderRadius: '12px',
                          color: '#fff' 
                        }} 
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                
                {/* Legend list */}
                <div className="flex flex-col gap-2 shrink-0 pr-4">
                  {statusChartData.map((entry, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: entry.color }} />
                      <span className="font-semibold text-slate-700 dark:text-slate-350">{entry.name}:</span>
                      <span className="font-bold text-slate-900 dark:text-white">{entry.value}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Chart 3: Task Priority Distribution */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col h-[22rem]">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="w-5 h-5 text-emerald-500" />
            <h3 className="text-sm font-bold text-slate-850 dark:text-slate-200 m-0">Task Priority Breakdown</h3>
          </div>
          <div className="flex-1 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={priorityChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:hidden" />
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" className="hidden dark:block" />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" allowDecimals={false} />
                <Tooltip 
                  cursor={{ fill: 'rgba(148, 163, 184, 0.05)' }}
                  contentStyle={{ 
                    backgroundColor: 'rgba(15, 23, 42, 0.9)', 
                    border: 'none', 
                    borderRadius: '12px',
                    color: '#fff' 
                  }} 
                />
                <Bar dataKey="value" name="Task Count" radius={[8, 8, 0, 0]}>
                  {priorityChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4: Project Progress Comparison */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col h-[22rem]">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="w-5 h-5 text-indigo-500" />
            <h3 className="text-sm font-bold text-slate-850 dark:text-slate-200 m-0">Project Completion Status</h3>
          </div>
          <div className="flex-1 w-full text-xs overflow-y-auto space-y-4 pr-1 scrollbar-thin">
            {data.project_progress.length === 0 ? (
              <p className="text-slate-450 dark:text-slate-500 font-medium py-10 text-center">Create a project workspace to track completion metrics</p>
            ) : (
              data.project_progress.map((project) => (
                <div key={project.project_id} className="space-y-2">
                  <div className="flex justify-between items-center text-xs font-semibold">
                    <span className="text-slate-800 dark:text-slate-200 font-bold truncate max-w-[70%]">
                      {project.project_name}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {project.progress_percentage}%
                    </span>
                  </div>
                  {/* Progress bar container */}
                  <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-300 ${project.progress_percentage === 100 ? 'bg-emerald-500' : 'bg-gradient-to-r from-purple-600 to-indigo-500'}`}
                      style={{ width: `${project.progress_percentage}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
