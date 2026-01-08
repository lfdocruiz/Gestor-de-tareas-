
import React, { useState } from 'react';
import { refineTaskDescription } from '../services/geminiService';

interface TaskFormProps {
  onAdd: (title: string, description?: string, priority?: 'low' | 'medium' | 'high', durationMs?: number) => void;
}

export const TaskForm: React.FC<TaskFormProps> = ({ onAdd }) => {
  const [title, setTitle] = useState('');
  const [isRefining, setIsRefining] = useState(false);
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [durationValue, setDurationValue] = useState<number>(1);
  const [durationUnit, setDurationUnit] = useState<'hours' | 'days'>('hours');

  const calculateDurationMs = () => {
    const multiplier = durationUnit === 'hours' ? 3600000 : 86400000;
    return durationValue * multiplier;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim()) {
      onAdd(title, undefined, priority, calculateDurationMs());
      setTitle('');
    }
  };

  const handleMagicRefine = async () => {
    if (!title.trim() || isRefining) return;
    setIsRefining(true);
    try {
      const result = await refineTaskDescription(title);
      onAdd(title, result.suggestedDescription, result.priority, calculateDurationMs());
      setTitle('');
    } catch (error) {
      console.error("AI Refinement failed", error);
      onAdd(title, undefined, priority, calculateDurationMs());
      setTitle('');
    } finally {
      setIsRefining(false);
    }
  };

  const priorityBtnBase = "px-3 py-1.5 text-[10px] font-black uppercase rounded-lg border transition-all flex-1 text-center cursor-pointer";

  return (
    <div className="mb-8">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="relative group">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="¿Qué tarea tienes pendiente hoy?"
            className="w-full px-5 py-4 pr-32 bg-white rounded-2xl border border-slate-200 focus:outline-none focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 transition-all text-slate-800 placeholder:text-slate-400 text-lg shadow-sm"
          />
          <div className="absolute right-2 top-2 flex gap-1">
             <button
              type="button"
              onClick={handleMagicRefine}
              disabled={!title.trim() || isRefining}
              className="px-3 py-2 bg-gradient-to-tr from-indigo-500 to-purple-500 text-white rounded-xl text-sm font-medium hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
              title="Refinar con IA"
            >
              {isRefining ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M5 2a1 1 0 011 1v1h1a1 1 0 110 2H6v1a1 1 0 11-2 0V6H3a1 1 0 110-2h1V3a1 1 0 011-1zm0 10a1 1 0 011 1v1h1a1 1 0 110 2H6v1a1 1 0 11-2 0v-1H3a1 1 0 110-2h1v-1a1 1 0 011-1zM12 2a1 1 0 01.967.744L14.146 7.2 17.1 9.134a1 1 0 010 1.732l-2.954 1.934-1.18 4.456a1 1 0 01-1.933 0l-1.18-4.456L6.9 10.866a1 1 0 010-1.732l2.954-1.934 1.18-4.456A1 1 0 0112 2z" />
                </svg>
              )}
              {isRefining ? 'IA...' : 'Auto'}
            </button>
            <button
              type="submit"
              disabled={!title.trim()}
              className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50 transition-colors shadow-md"
            >
              Añadir
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 bg-white/50 p-3 rounded-2xl border border-slate-100">
            <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest pl-2">Prioridad:</span>
            <div className="flex gap-2 w-full sm:w-auto flex-1">
              <button
                type="button"
                onClick={() => setPriority('low')}
                className={`${priorityBtnBase} ${priority === 'low' ? 'bg-emerald-500 text-white border-emerald-500' : 'bg-white text-emerald-500 border-emerald-100'}`}
              >
                Baja
              </button>
              <button
                type="button"
                onClick={() => setPriority('medium')}
                className={`${priorityBtnBase} ${priority === 'medium' ? 'bg-amber-500 text-white border-amber-500' : 'bg-white text-amber-500 border-amber-100'}`}
              >
                Media
              </button>
              <button
                type="button"
                onClick={() => setPriority('high')}
                className={`${priorityBtnBase} ${priority === 'high' ? 'bg-rose-500 text-white border-rose-500' : 'bg-white text-rose-500 border-rose-100'}`}
              >
                Alta
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 bg-white/50 p-3 rounded-2xl border border-slate-100">
            <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest pl-2">Vencimiento:</span>
            <div className="flex gap-2 w-full">
              <input 
                type="number" 
                min="1" 
                value={durationValue} 
                onChange={(e) => setDurationValue(Number(e.target.value))}
                className="w-16 px-2 py-1 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />
              <select 
                value={durationUnit} 
                onChange={(e) => setDurationUnit(e.target.value as 'hours' | 'days')}
                className="flex-1 px-2 py-1 text-sm rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-100 bg-white"
              >
                <option value="hours">Horas</option>
                <option value="days">Días</option>
              </select>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
