
import React, { useEffect, useState } from 'react';
import { Task } from '../types';

interface TaskItemProps {
  task: Task;
  onUpdateProgress: (id: string, progress: number) => void;
  onDelete: (id: string) => void;
}

export const TaskItem: React.FC<TaskItemProps> = ({ task, onUpdateProgress, onDelete }) => {
  const [isDelayed, setIsDelayed] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = Date.now();
      const diff = task.deadline - now;
      
      if (task.progress === 100) {
        setIsDelayed(false);
        setTimeRemaining('Completada');
        return;
      }

      if (diff < 0) {
        setIsDelayed(true);
        const overdue = Math.abs(diff);
        const h = Math.floor(overdue / 3600000);
        const m = Math.floor((overdue % 3600000) / 60000);
        setTimeRemaining(`Retraso: ${h}h ${m}m`);
      } else {
        setIsDelayed(false);
        const h = Math.floor(diff / 3600000);
        const m = Math.floor((diff % 3600000) / 60000);
        setTimeRemaining(`Faltan: ${h}h ${m}m`);
      }
    };

    const interval = setInterval(updateTime, 60000); // Update every minute
    updateTime();

    return () => clearInterval(interval);
  }, [task.deadline, task.progress]);

  const priorityColors = {
    low: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    medium: 'bg-amber-100 text-amber-700 border-amber-200',
    high: 'bg-rose-100 text-rose-700 border-rose-200',
  };

  const isDone = task.progress === 100;

  const formatDate = (ts: number) => {
    return new Intl.DateTimeFormat('es-ES', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ts));
  };

  return (
    <div className={`group flex flex-col p-5 mb-4 transition-all duration-300 rounded-3xl border glass-card hover:shadow-xl ${isDone ? 'opacity-70 bg-slate-50/50' : 'border-slate-200 shadow-sm'} ${isDelayed && !isDone ? 'ring-2 ring-rose-400 ring-offset-2 animate-pulse bg-rose-50/30' : ''}`}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
            <h3 className={`font-bold text-slate-800 text-lg leading-tight ${isDone ? 'line-through decoration-slate-400' : ''}`}>
              {task.title}
            </h3>
            <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full border tracking-tighter ${priorityColors[task.priority]}`}>
              {task.priority}
            </span>
            {isDelayed && !isDone && (
              <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-rose-600 text-white border border-rose-700 shadow-sm">
                Vencida
              </span>
            )}
            {!isDone && (
              <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full border border-slate-200 ${isDelayed ? 'text-rose-600 bg-rose-50' : 'text-slate-500 bg-slate-50'}`}>
                {timeRemaining}
              </span>
            )}
          </div>
          {task.description && (
            <p className="text-sm text-slate-500 leading-relaxed line-clamp-2">
              {task.description}
            </p>
          )}
        </div>
        <button 
          onClick={() => onDelete(task.id)}
          className="ml-4 p-2.5 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
          aria-label="Eliminar tarea"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>

      <div className="space-y-3">
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Progreso de ejecución</span>
            <span className={`text-xs font-black ${isDone ? 'text-emerald-600' : 'text-indigo-600'}`}>
              {task.progress}%
            </span>
          </div>
          <div className="relative h-2 w-full bg-slate-100 rounded-full overflow-hidden mb-3">
            <div 
              className={`h-full transition-all duration-700 ease-out ${isDone ? 'bg-emerald-500' : 'bg-gradient-to-r from-indigo-500 to-purple-500'}`}
              style={{ width: `${task.progress}%` }}
            />
          </div>
          <input
            type="range"
            min="0"
            max="100"
            step="5"
            value={task.progress}
            onChange={(e) => onUpdateProgress(task.id, parseInt(e.target.value))}
            className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600 hover:accent-indigo-700 transition-all"
          />
        </div>

        <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-x-4 gap-y-2">
          <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-medium">
            <svg className="w-3.5 h-3.5 opacity-70" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>Creado: <strong className="text-slate-500">{formatDate(task.createdAt)}</strong></span>
          </div>
          
          <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-medium">
            <svg className="w-3.5 h-3.5 opacity-70" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>Vence: <strong className={isDelayed && !isDone ? 'text-rose-500' : 'text-slate-500'}>{formatDate(task.deadline)}</strong></span>
          </div>

          {isDone && task.completedAt && (
             <div className="flex items-center gap-1.5 text-[10px] text-emerald-600 font-medium">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Cerrado: <strong className="text-emerald-700">{formatDate(task.completedAt)}</strong></span>
              </div>
          )}
        </div>
      </div>
    </div>
  );
};
