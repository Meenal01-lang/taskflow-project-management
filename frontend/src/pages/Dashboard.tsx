import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Folder, CheckCircle, Clock, AlertTriangle, ListTodo, 
  ArrowRight, Activity, Calendar, ClipboardList, RefreshCw 
} from 'lucide-react';
import API from '../services/api';

interface Summary {
  total_projects: number;
  total_tasks: number;
  completed_tasks: number;
  pending_tasks: number;
  overdue_tasks: number;
}

interface ActivityLog {
  id: number;
  project_id: number | null;
  description: string;
  created_at: string;
}

interface UpcomingTask {
  id: number;
  project_id: number;
  projectName: string;
  title: string;
  priority: string;
  due_date: string;
  status: string;
}

export const Dashboard: React.FC = () => {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [upcomingTasks, setUpcomingTasks] = useState<UpcomingTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      // 1. Fetch Analytics (which includes dashboard summary)
      const analyticsRes = await API.get('/api/analytics');
      setSummary(analyticsRes.data.summary);

      // 2. Fetch Activities
      const activitiesRes = await API.get('/api/activities');
      setActivities(activitiesRes.data);

      // 3. Compile Upcoming Tasks dynamically
      const projRes = await API.get('/api/projects');
      const projects = projRes.data;
      const allUpcoming: UpcomingTask[] = [];

      for (const project of projects) {
        const pDetailsRes = await API.get(`/api/projects/${project.id}`);
        const tasks = pDetailsRes.data.tasks || [];
        
        tasks.forEach((task: any) => {
          if (task.status !== 'Done') {
            allUpcoming.push({
              id: task.id,
              project_id: project.id,
              projectName: project.name,
              title: task.title,
              priority: task.priority,
              due_date: task.due_date,
              status: task.status
            });
          }
        });
      }

      // Sort by due date ascending
      allUpcoming.sort((a, b) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime());
      // Keep only top 5
      setUpcomingTasks(allUpcoming.slice(0, 5));
    } catch (err: any) {
      console.error(err);
      setError('Failed to load dashboard metrics. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString(undefined, { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatTime = (timeStr: string) => {
    return new Date(timeStr).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High': return 'bg-rose-500/10 text-rose-500 border-rose-500/20';
      case 'Medium': return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
      default: return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-purple-500/30 border-t-purple-600 rounded-full animate-spin" />
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Synchronizing workspace...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[70vh]">
        <div className="text-center max-w-md p-6 bg-rose-500/5 border border-rose-500/10 rounded-2xl">
          <AlertTriangle className="w-10 h-10 text-rose-500 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">Error Loading Dashboard</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">{error}</p>
          <button 
            onClick={fetchDashboardData}
            className="flex items-center gap-2 px-4 py-2 bg-rose-500 hover:bg-rose-600 text-white rounded-xl text-sm font-semibold mx-auto transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Try Again</span>
          </button>
        </div>
      </div>
    );
  }

  const cards = [
    { 
      title: 'Total Projects', 
      value: summary?.total_projects || 0, 
      icon: Folder, 
      color: 'text-purple-600 dark:text-purple-400 bg-purple-500/10 border-purple-500/20',
      link: '/projects'
    },
    { 
      title: 'Total Tasks', 
      value: summary?.total_tasks || 0, 
      icon: ClipboardList, 
      color: 'text-blue-600 dark:text-blue-400 bg-blue-500/10 border-blue-500/20',
      link: '/projects'
    },
    { 
      title: 'Completed Tasks', 
      value: summary?.completed_tasks || 0, 
      icon: CheckCircle, 
      color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
      link: '/projects'
    },
    { 
      title: 'Pending Tasks', 
      value: summary?.pending_tasks || 0, 
      icon: Clock, 
      color: 'text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20',
      link: '/projects'
    },
    { 
      title: 'Overdue Tasks', 
      value: summary?.overdue_tasks || 0, 
      icon: AlertTriangle, 
      color: summary?.overdue_tasks && summary.overdue_tasks > 0 
        ? 'text-rose-600 dark:text-rose-400 bg-rose-500/15 border-rose-500/30 font-bold animate-pulse'
        : 'text-slate-500 bg-slate-500/10 border-slate-500/20',
      link: '/projects'
    },
  ];

  return (
    <div className="p-6 space-y-8 max-w-7xl mx-auto">
      {/* Welcome Banner */}
      <div className="relative p-6 md:p-8 bg-gradient-to-r from-purple-900 to-indigo-950 rounded-3xl overflow-hidden shadow-xl border border-purple-500/20">
        <div className="absolute top-0 right-0 w-80 h-80 bg-purple-600/10 rounded-full blur-3xl -mr-16 -mt-16" />
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight m-0">
              Workspace Overview
            </h1>
            <p className="text-sm md:text-base text-purple-200 mt-2 max-w-xl">
              Track project progress, collaborate on tasks, and analyze your completion milestones in real time.
            </p>
          </div>
          <button 
            onClick={fetchDashboardData}
            className="flex items-center gap-2 bg-white/10 hover:bg-white/15 text-white border border-white/20 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all hover:scale-[1.02] shadow-sm backdrop-blur-md"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Sync Stats</span>
          </button>
        </div>
      </div>

      {/* Analytics Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link 
              key={card.title} 
              to={card.link}
              className="flex flex-col justify-between p-5 bg-white border border-slate-200 rounded-2xl shadow-sm dark:bg-slate-900 dark:border-slate-800 hover:shadow-md hover:border-slate-300 dark:hover:border-slate-700 transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  {card.title}
                </span>
                <div className={`p-2 rounded-xl border ${card.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-2xl font-bold text-slate-900 dark:text-white">
                  {card.value}
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Two-Column Activity & Upcoming Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Left Column: Recent Activity Log */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col h-[28rem]">
          <div className="flex items-center gap-2.5 mb-6">
            <div className="p-2 bg-purple-500/10 border border-purple-500/20 text-purple-500 rounded-xl">
              <Activity className="w-5 h-5" />
            </div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white m-0">Recent Activity Feed</h3>
          </div>
          
          <div className="flex-1 overflow-y-auto pr-1 scrollbar-thin space-y-4">
            {activities.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center text-slate-400 dark:text-slate-500 py-10">
                <ListTodo className="w-10 h-10 mb-2 opacity-50" />
                <p className="text-sm font-medium">No activity logged yet</p>
                <p className="text-xs">Your workspace changes will appear here.</p>
              </div>
            ) : (
              <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-100 dark:before:bg-slate-800">
                {activities.map((act) => (
                  <div key={act.id} className="relative flex flex-col gap-1">
                    {/* Circle bullet */}
                    <span className="absolute -left-6 top-1.5 flex h-2 w-2 rounded-full bg-purple-500 ring-4 ring-white dark:ring-slate-900" />
                    <p className="text-sm text-slate-700 dark:text-slate-300 font-medium leading-relaxed">
                      {act.description}
                    </p>
                    <span className="text-xs text-slate-400 dark:text-slate-500">
                      {formatTime(act.created_at)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Upcoming / Overdue Tasks */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col h-[28rem]">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-indigo-500/10 border border-indigo-500/20 text-indigo-500 rounded-xl">
                <Calendar className="w-5 h-5" />
              </div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white m-0">Upcoming Due Dates</h3>
            </div>
            <Link 
              to="/projects"
              className="flex items-center gap-1.5 text-xs font-semibold text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 transition-colors"
            >
              <span>View Boards</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="flex-1 overflow-y-auto pr-1 scrollbar-thin space-y-3">
            {upcomingTasks.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center text-slate-400 dark:text-slate-500 py-10">
                <CheckCircle className="w-10 h-10 mb-2 opacity-50 text-emerald-500" />
                <p className="text-sm font-medium">All tasks completed!</p>
                <p className="text-xs">No pending deadlines in your projects.</p>
              </div>
            ) : (
              upcomingTasks.map((task) => (
                <div 
                  key={task.id} 
                  className="p-4 bg-slate-50 hover:bg-slate-100/50 dark:bg-slate-950/40 dark:hover:bg-slate-950/70 border border-slate-150 dark:border-slate-850 rounded-2xl flex flex-col sm:flex-row justify-between sm:items-center gap-3 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-800 dark:text-slate-200 truncate">
                      {task.title}
                    </p>
                    <p className="text-xs text-slate-400 dark:text-slate-500 truncate mt-1">
                      Project: <span className="font-semibold text-slate-500 dark:text-slate-400">{task.projectName}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    {/* Priority badge */}
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getPriorityColor(task.priority)}`}>
                      {task.priority}
                    </span>
                    {/* Due date */}
                    <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{formatDate(task.due_date)}</span>
                    </span>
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
