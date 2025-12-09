import React from 'react';
import { Task } from '../types';

interface TaskItemProps {
  task: Task;
  isActive: boolean;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onSelect: (id: string) => void;
}

export const TaskItem: React.FC<TaskItemProps> = ({ task, isActive, onToggle, onDelete, onSelect }) => {
  return (
    <div 
      className={`
        group relative flex items-center gap-3 p-4 rounded-xl border transition-all duration-200 cursor-pointer
        ${isActive 
          ? 'bg-indigo-500/10 border-indigo-500/50 shadow-[0_0_15px_rgba(99,102,241,0.15)]' 
          : 'bg-slate-800 border-slate-700 hover:border-slate-600'
        }
        ${task.completed ? 'opacity-60' : 'opacity-100'}
      `}
      onClick={() => onSelect(task.id)}
    >
        {/* Active Indicator Bar */}
       {isActive && <div className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-500 rounded-l-xl"></div>}

      <button
        onClick={(e) => {
          e.stopPropagation();
          onToggle(task.id);
        }}
        className={`
            w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors
            ${task.completed 
                ? 'bg-emerald-500 border-emerald-500 text-white' 
                : 'border-slate-500 hover:border-indigo-400'
            }
        `}
      >
        {task.completed && <i className="fas fa-check text-xs"></i>}
      </button>

      <div className="flex-1 min-w-0">
        <p className={`font-medium truncate ${task.completed ? 'line-through text-slate-500' : 'text-slate-200'}`}>
            {task.title}
        </p>
      </div>

      <div className="flex items-center gap-3">
        <div className="text-xs font-mono font-bold text-slate-400 bg-slate-900 px-2 py-1 rounded-md">
            {task.actPomodoros} / <span className="text-slate-600">{task.estPomodoros}</span>
        </div>
        
        <button 
            onClick={(e) => {
                e.stopPropagation();
                onDelete(task.id);
            }}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-400/10 transition-colors opacity-0 group-hover:opacity-100"
        >
            <i className="fas fa-trash-alt"></i>
        </button>
      </div>
    </div>
  );
};