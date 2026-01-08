
import React, { useState, useEffect, useMemo } from 'react';
import { Task, FilterType } from './types';
import { TaskForm } from './components/TaskForm';
import { TaskItem } from './components/TaskItem';

const App: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState<FilterType>('active');
  const [isLoading, setIsLoading] = useState(true);
  const [hasGlobalDelay, setHasGlobalDelay] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('smart_tasks_v3');
    if (saved) {
      try {
        setTasks(JSON.parse(saved));
      } catch (e) {
        console.error("Error loading tasks", e);
      }
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem('smart_tasks_v3', JSON.stringify(tasks));
    }
  }, [tasks, isLoading]);

  // Global Delay Alarm monitor based on specific deadlines
  useEffect(() => {
    const monitor = setInterval(() => {
      const now = Date.now();
      const delayed = tasks.some(t => t.progress < 100 && now > t.deadline);
      setHasGlobalDelay(delayed);
    }, 5000); // Check every 5 seconds for efficiency
    return () => clearInterval(monitor);
  }, [tasks]);

  const addTask = (
    title: string, 
    description?: string, 
    priority: 'low' | 'medium' | 'high' = 'medium',
    durationMs: number = 3600000 // Default 1 hour
  ) => {
    const now = Date.now();
    const newTask: Task = {
      id: crypto.randomUUID(),
      title,
      description,
      completed: false,
      progress: 0,
      priority,
      createdAt: now,
      deadline: now + durationMs,
    };
    setTasks(prev => [newTask, ...prev]);
  };

  const updateProgress = (id: string, progress: number) => {
    setTasks(prev => prev.map(t => {
      if (t.id === id) {
        const isNowComplete = progress === 100;
        const wasComplete = t.progress === 100;
        return { 
          ...t, 
          progress, 
          completed: isNowComplete,
          completedAt: isNowComplete && !wasComplete ? Date.now() : (isNowComplete ? t.completedAt : undefined)
        };
      }
      return t;
    }));
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const filteredTasks = useMemo(() => {
    if (filter === 'active') return tasks.filter(t => t.progress < 100);
    if (filter === 'completed') return tasks.filter(t => t.progress === 100);
    return tasks;
  }, [tasks, filter]);

  const stats = useMemo(() => {
    const now = new Date();
    const todayStr = now.toDateString();
    const thisMonth = now.getMonth();
    const thisYear = now.getFullYear();

    const completed = tasks.filter(t => t.completed && t.completedAt);
    const pending = tasks.filter(t => t.progress < 100);

    const isToday = (ts: number) => new Date(ts).toDateString() === todayStr;
    const isThisMonth = (ts: number) => {
      const d = new Date(ts);
      return d.getMonth() === thisMonth && d.getFullYear() === thisYear;
    };
    const isThisYear = (ts: number) => new Date(ts).getFullYear() === thisYear;

    const completedToday = completed.filter(t => isToday(t.completedAt!));
    const pendingToday = pending.filter(t => isToday(t.createdAt));
    const totalToday = completedToday.length + pendingToday.length;

    const completedMonth = completed.filter(t => isThisMonth(t.completedAt!));
    const pendingMonth = pending.filter(t => isThisMonth(t.createdAt));
    const totalMonth = completedMonth.length + pendingMonth.length;

    const completedYear = completed.filter(t => isThisYear(t.completedAt!));
    const pendingYear = pending.filter(t => isThisYear(t.createdAt));
    const totalYear = completedYear.length + pendingYear.length;

    return {
      today: {
        count: completedToday.length,
        percent: totalToday > 0 ? Math.round((completedToday.length / totalToday) * 100) : 0
      },
      month: {
        count: completedMonth.length,
        percent: totalMonth > 0 ? Math.round((completedMonth.length / totalMonth) * 100) : 0
      },
      year: {
        count: completedYear.length,
        percent: totalYear > 0 ? Math.round((completedYear.length / totalYear) * 100) : 0
      }
    };
  }, [tasks]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-12 bg-slate-50 text-slate-900 selection:bg-indigo-100 selection:text-indigo-700">
      <header className="sticky top-0 z-30 w-full bg-white/80 backdrop-blur-md border-b border-slate-200 px-6 py-4 mb-8">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-indigo-200 shadow-lg relative">
                <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                {hasGlobalDelay && (
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 rounded-full border-2 border-white animate-ping"></div>
                )}
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-slate-900">TaskFlow</h1>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Gestor de Rendimiento</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {hasGlobalDelay && (
                <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-rose-50 border border-rose-100 rounded-full animate-pulse">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                  </span>
                  <span className="text-[10px] font-black text-rose-600 uppercase">Alarma: Tareas Vencidas</span>
                </div>
              )}
              <div className="flex gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
                <button 
                  onClick={() => setFilter('active')}
                  className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-all ${filter === 'active' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'}`}
                >
                  Activas
                </button>
                <button 
                  onClick={() => setFilter('completed')}
                  className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-all ${filter === 'completed' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'}`}
                >
                  Hechas
                </button>
              </div>
            </div>
          </div>
          
          {hasGlobalDelay && (
            <div className="sm:hidden mt-3 px-3 py-2 bg-rose-600 text-white rounded-xl flex items-center justify-center gap-2 animate-pulse shadow-lg">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
              <span className="text-xs font-black uppercase">¡Alerta de Vencimiento Crítico!</span>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6">
        {/* Estadísticas Detalladas con Unidades y Porcentaje */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
          {/* Tarjeta Hoy */}
          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-between relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:scale-110 transition-transform">
               <svg className="w-12 h-12 text-indigo-600" fill="currentColor" viewBox="0 0 20 20"><path d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" /></svg>
            </div>
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-widest mb-4">Hoy</span>
            <div>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-black text-slate-800">{stats.today.count}</span>
                <span className="text-xs font-bold text-slate-400 uppercase">Logros</span>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-500 transition-all duration-1000" style={{ width: `${stats.today.percent}%` }} />
                </div>
                <span className="text-xs font-black text-indigo-600 whitespace-nowrap">{stats.today.percent}%</span>
              </div>
            </div>
          </div>

          {/* Tarjeta Mes */}
          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-between relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:scale-110 transition-transform">
               <svg className="w-12 h-12 text-emerald-600" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" /></svg>
            </div>
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-widest mb-4">Mes</span>
            <div>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-black text-slate-800">{stats.month.count}</span>
                <span className="text-xs font-bold text-slate-400 uppercase">Logros</span>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 transition-all duration-1000" style={{ width: `${stats.month.percent}%` }} />
                </div>
                <span className="text-xs font-black text-emerald-600 whitespace-nowrap">{stats.month.percent}%</span>
              </div>
            </div>
          </div>

          {/* Tarjeta Año */}
          <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-between relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:scale-110 transition-transform">
               <svg className="w-12 h-12 text-amber-600" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd" /></svg>
            </div>
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-widest mb-4">Año</span>
            <div>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-black text-slate-800">{stats.year.count}</span>
                <span className="text-xs font-bold text-slate-400 uppercase">Logros</span>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-500 transition-all duration-1000" style={{ width: `${stats.year.percent}%` }} />
                </div>
                <span className="text-xs font-black text-amber-600 whitespace-nowrap">{stats.year.percent}%</span>
              </div>
            </div>
          </div>
        </section>

        <TaskForm onAdd={addTask} />

        <section className="mt-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest">
              {filter === 'active' ? 'Tareas en curso' : 'Historial de éxitos'}
            </h2>
            <div className="h-px flex-1 bg-slate-200 mx-4"></div>
            <span className="text-[10px] font-bold text-indigo-500 bg-indigo-50 px-2 py-1 rounded-md">
              {filteredTasks.length} ITEMS
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2">
            {filteredTasks.length > 0 ? (
              filteredTasks.map(task => (
                <TaskItem 
                  key={task.id} 
                  task={task} 
                  onUpdateProgress={updateProgress} 
                  onDelete={deleteTask} 
                />
              ))
            ) : (
              <div className="text-center py-24 bg-white rounded-3xl border-2 border-dashed border-slate-200">
                <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                   <svg className="w-10 h-10 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-7.714 2.143L11 21l-2.286-6.857L1 12l7.714-2.143L11 3z" />
                  </svg>
                </div>
                <h3 className="text-slate-600 font-bold">Todo bajo control</h3>
                <p className="text-slate-400 text-sm mt-2 max-w-[280px] mx-auto">
                  {filter === 'active' 
                    ? "No hay tareas pendientes. ¡Buen trabajo!" 
                    : "Aún no has completado ninguna tarea. ¡Tú puedes!"}
                </p>
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className="mt-20 py-8 border-t border-slate-200 text-center">
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
          Sistema de Gestión de Alto Rendimiento &copy; {new Date().getFullYear()}
        </p>
      </footer>
    </div>
  );
};

export default App;
