import React from 'react';
import { TimerMode } from '../types';

interface TimerDisplayProps {
  timeLeft: number;
  mode: TimerMode;
  totalTime: number;
}

export const TimerDisplay: React.FC<TimerDisplayProps> = ({ timeLeft, mode, totalTime }) => {
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  
  // Format MM:SS
  const formattedTime = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  
  // Calculate progress percentage for circle
  const radius = 120;
  const circumference = 2 * Math.PI * radius;
  const progress = timeLeft / totalTime;
  const strokeDashoffset = circumference - progress * circumference;

  const getColor = () => {
    switch(mode) {
      case TimerMode.FOCUS: return 'stroke-indigo-500';
      case TimerMode.SHORT_BREAK: return 'stroke-emerald-500';
      case TimerMode.LONG_BREAK: return 'stroke-blue-500';
      default: return 'stroke-indigo-500';
    }
  };

  const getLabel = () => {
     switch(mode) {
      case TimerMode.FOCUS: return 'Foco Total';
      case TimerMode.SHORT_BREAK: return 'Pausa Curta';
      case TimerMode.LONG_BREAK: return 'Pausa Longa';
    }
  }

  return (
    <div className="relative flex flex-col items-center justify-center py-8">
      {/* SVG Ring */}
      <div className="relative w-64 h-64 sm:w-80 sm:h-80">
        <svg className="w-full h-full transform -rotate-90">
          <circle
            cx="50%"
            cy="50%"
            r={radius}
            className="stroke-slate-800 fill-none"
            strokeWidth="8"
          />
          <circle
            cx="50%"
            cy="50%"
            r={radius}
            className={`fill-none transition-all duration-1000 ease-linear ${getColor()}`}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
          />
        </svg>
        
        {/* Time Text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-6xl sm:text-7xl font-bold tracking-tight text-white tabular-nums drop-shadow-2xl">
                {formattedTime}
            </span>
            <span className="mt-2 text-lg font-medium text-slate-400 uppercase tracking-widest">
                {getLabel()}
            </span>
        </div>
      </div>
    </div>
  );
};