import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Bell, Menu, Moon, Sun, AlertTriangle, Calendar, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';

interface NavbarProps {
  onMenuClick: () => void;
}

interface AlertItem {
  id: string;
  type: 'overdue' | 'upcoming_task' | 'upcoming_project';
  title: string;
  meta: string;
  date: string;
}

export const Navbar: React.FC<NavbarProps> = ({ onMenuClick }) => {
  const { user } = useAuth();
  const location = useLocation();
  const [darkTheme, setDarkTheme] = useState(() => {
    return localStorage.getItem('theme') === 'dark' || 
      (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);

  // Apply theme class
  useEffect(() => {
    if (darkTheme) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkTheme]);

  // Fetch projects & tasks to compute notifications
  useEffect(() => {
    if (!user) return;
    const fetchNotificationsData = async () => {
      try {
        const projRes = await API.get('/api/projects');
        const projects = projRes.data;
        const compiledAlerts: AlertItem[] = [];
        const todayStr = new Date().toISOString().split('T')[0];
        const today = new Date(todayStr);

        for (const project of projects) {
          // Fetch tasks for each project
          const taskRes = await API.get(`/api/projects/${project.id}`);
          const detailedProject = taskRes.data;
          
          // Check project deadline
          if (detailedProject.end_date && detailedProject.status !== 'Completed') {
            const projEnd = new Date(detailedProject.end_date);
            const diffTime = projEnd.getTime() - today.getTime();
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            
            if (diffDays < 0) {
              compiledAlerts.push({
                id: `proj-overdue-${project.id}`,
                type: 'overdue',
                title: `Project Overdue: ${project.name}`,
                meta: `Deadline was ${detailedProject.end_date}`,
                date: detailedProject.end_date,
              });
            } else if (diffDays <= 3) {
              compiledAlerts.push({
                id: `proj-soon-${project.id}`,
                type: 'upcoming_project',
                title: `Project Ending Soon: ${project.name}`,
                meta: `Ends in ${diffDays} day${diffDays === 1 ? '' : 's'} (${detailedProject.end_date})`,
                date: detailedProject.end_date,
              });
            }
          }

          // Check tasks
          const tasks = detailedProject.tasks || [];
          for (const task of tasks) {
            if (task.status === 'Done') continue;
            
            const taskDue = new Date(task.due_date);
            const diffTime = taskDue.getTime() - today.getTime();
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            if (diffDays < 0) {
              compiledAlerts.push({
                id: `task-overdue-${task.id}`,
                type: 'overdue',
                title: `Task Overdue: ${task.title}`,
                meta: `Due date was ${task.due_date} (Project: ${project.name})`,
                date: task.due_date,
              });
            } else if (diffDays <= 3) {
              compiledAlerts.push({
                id: `task-soon-${task.id}`,
                type: 'upcoming_task',
                title: `Task Due Soon: ${task.title}`,
                meta: `Due in ${diffDays} day${diffDays === 1 ? '' : 's'} (Project: ${project.name})`,
                date: task.due_date,
              });
            }
          }
        }
        
        // Sort alerts: overdue first, then by date ascending
        compiledAlerts.sort((a, b) => {
          if (a.type === 'overdue' && b.type !== 'overdue') return -1;
          if (a.type !== 'overdue' && b.type === 'overdue') return 1;
          return new Date(a.date).getTime() - new Date(b.date).getTime();
        });

        setAlerts(compiledAlerts);
      } catch (err) {
        console.error('Error computing notifications:', err);
      }
    };

    fetchNotificationsData();
    // Refresh alerts every 5 minutes
    const interval = setInterval(fetchNotificationsData, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [user]);

  // Page titles map
  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/') return 'Dashboard';
    if (path.startsWith('/projects')) return 'Project Workspace';
    if (path === '/analytics') return 'Performance Analytics';
    if (path === '/profile') return 'Profile Settings';
    return 'TaskFlow';
  };

  const getInitials = (name: string) => {
    return name ? name.charAt(0).toUpperCase() : 'U';
  };

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-16 px-6 bg-white border-b border-slate-200 dark:bg-slate-900 dark:border-slate-800 transition-colors duration-200">
      {/* Left items */}
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="p-2 -ml-2 text-slate-500 rounded-lg hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 md:hidden"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white m-0">
          {getPageTitle()}
        </h2>
      </div>

      {/* Right items */}
      <div className="flex items-center gap-3">
        {/* Dark/Light mode toggle */}
        <button
          onClick={() => setDarkTheme(!darkTheme)}
          className="p-2 text-slate-500 rounded-xl hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
          title="Toggle Theme"
        >
          {darkTheme ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
        </button>

        {/* Notifications Popover */}
        <div className="relative">
          <button
            onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
            className={`p-2 text-slate-500 rounded-xl hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-all ${isNotificationsOpen ? 'bg-slate-100 dark:bg-slate-800' : ''}`}
            title="Notifications"
          >
            <Bell className="w-5 h-5" />
            {alerts.length > 0 && (
              <span className="absolute top-1.5 right-1.5 flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500"></span>
              </span>
            )}
          </button>

          {isNotificationsOpen && (
            <>
              {/* Click outside overlay */}
              <div className="fixed inset-0 z-40" onClick={() => setIsNotificationsOpen(false)} />
              
              <div className="absolute right-0 mt-2.5 w-80 md:w-96 max-h-[30rem] overflow-y-auto z-50 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl py-2 scrollbar-thin">
                <div className="px-4 py-2 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-900/50">
                  <span className="font-semibold text-sm text-slate-900 dark:text-white">Workspace Alerts</span>
                  <span className="text-xs bg-rose-500/10 text-rose-500 px-2.5 py-0.5 rounded-full font-medium">
                    {alerts.length} active
                  </span>
                </div>
                
                <div className="divide-y divide-slate-100 dark:divide-slate-900">
                  {alerts.length === 0 ? (
                    <div className="px-6 py-10 text-center flex flex-col items-center justify-center gap-2">
                      <CheckCircle2 className="w-8 h-8 text-emerald-500" />
                      <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">No urgent deadlines or overdue items!</p>
                      <p className="text-xs text-slate-400">You're fully caught up.</p>
                    </div>
                  ) : (
                    alerts.map((alert) => (
                      <div key={alert.id} className="p-4 hover:bg-slate-50 dark:hover:bg-slate-900/30 transition-colors flex gap-3">
                        <div className="mt-0.5">
                          {alert.type === 'overdue' ? (
                            <div className="p-1.5 rounded-lg bg-rose-500/10 text-rose-500">
                              <AlertTriangle className="w-4 h-4" />
                            </div>
                          ) : (
                            <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-500">
                              <Calendar className="w-4 h-4" />
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`text-xs font-semibold truncate ${alert.type === 'overdue' ? 'text-rose-500 dark:text-rose-400' : 'text-slate-800 dark:text-slate-200'}`}>
                            {alert.title}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                            {alert.meta}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Vertical divider */}
        <div className="w-px h-6 bg-slate-200 dark:bg-slate-800" />

        {/* User initials bubble */}
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-tr from-purple-600 to-indigo-500 text-white font-bold text-sm shadow-md">
            {getInitials(user?.username || '')}
          </div>
          <span className="hidden sm:inline text-sm font-medium text-slate-700 dark:text-slate-300">
            {user?.username}
          </span>
        </div>
      </div>
    </header>
  );
};
