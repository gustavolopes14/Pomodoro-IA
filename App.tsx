import React, { useState, useEffect, useRef } from 'react';
import { TimerDisplay } from './components/TimerDisplay';
import { TaskItem } from './components/TaskItem';
import { SmartTaskCreator } from './components/SmartTaskCreator';
import { Button } from './components/Button';
import { Task, TimerMode, DEFAULT_SETTINGS } from './types';
import { getMotivationalQuote } from './services/geminiService';

const App: React.FC = () => {
  // --- Timer State ---
  const [mode, setMode] = useState<TimerMode>(TimerMode.FOCUS);
  const [timeLeft, setTimeLeft] = useState(DEFAULT_SETTINGS.focusDuration * 60);
  const [isRunning, setIsRunning] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // --- Task State ---
  const [tasks, setTasks] = useState<Task[]>([]);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);

  // --- UI/Motivation State ---
  const [quote, setQuote] = useState<string>("Foco é dizer não para as boas ideias.");

  // --- Sound ---
  // Simple beep sound for timer finish
  const playSound = () => {
    const audio = new Audio('https://assets.mixkit.co/sfx/preview/mixkit-alarm-digital-clock-beep-989.mp3');
    audio.volume = 0.5;
    audio.play().catch(e => console.log("Audio play blocked", e));
  };

  // --- Timer Logic ---
  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isRunning) {
      // Timer Finished
      handleTimerComplete();
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, timeLeft]);

  // Update motivation on mount
  useEffect(() => {
      getMotivationalQuote().then(setQuote);
  }, []);

  const handleTimerComplete = () => {
    setIsRunning(false);
    playSound();
    
    // If in focus mode and we have an active task, increment its pomodoro count
    if (mode === TimerMode.FOCUS && activeTaskId) {
        setTasks(prev => prev.map(t => 
            t.id === activeTaskId ? { ...t, actPomodoros: t.actPomodoros + 1 } : t
        ));
    }

    // Auto-switch mode suggestion logic
    if (mode === TimerMode.FOCUS) {
        setMode(TimerMode.SHORT_BREAK);
        setTimeLeft(DEFAULT_SETTINGS.shortBreakDuration * 60);
    } else {
        setMode(TimerMode.FOCUS);
        setTimeLeft(DEFAULT_SETTINGS.focusDuration * 60);
    }
  };

  const toggleTimer = () => setIsRunning(!isRunning);

  const resetTimer = () => {
    setIsRunning(false);
    switch (mode) {
      case TimerMode.FOCUS:
        setTimeLeft(DEFAULT_SETTINGS.focusDuration * 60);
        break;
      case TimerMode.SHORT_BREAK:
        setTimeLeft(DEFAULT_SETTINGS.shortBreakDuration * 60);
        break;
      case TimerMode.LONG_BREAK:
        setTimeLeft(DEFAULT_SETTINGS.longBreakDuration * 60);
        break;
    }
  };

  const switchMode = (newMode: TimerMode) => {
    setMode(newMode);
    setIsRunning(false);
    switch (newMode) {
        case TimerMode.FOCUS:
          setTimeLeft(DEFAULT_SETTINGS.focusDuration * 60);
          break;
        case TimerMode.SHORT_BREAK:
          setTimeLeft(DEFAULT_SETTINGS.shortBreakDuration * 60);
          break;
        case TimerMode.LONG_BREAK:
          setTimeLeft(DEFAULT_SETTINGS.longBreakDuration * 60);
          break;
      }
  };

  // --- Task Handlers ---
  const addTasks = (titles: string[]) => {
    const newTasks: Task[] = titles.map(title => ({
        id: crypto.randomUUID(),
        title,
        completed: false,
        estPomodoros: 1,
        actPomodoros: 0
    }));
    setTasks(prev => [...prev, ...newTasks]);
    // If no active task, set the first new one as active
    if (!activeTaskId && newTasks.length > 0) {
        setActiveTaskId(newTasks[0].id);
    }
  };

  const toggleTask = (id: string) => {
    setTasks(prev => prev.map(t => 
        t.id === id ? { ...t, completed: !t.completed } : t
    ));
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
    if (activeTaskId === id) setActiveTaskId(null);
  };

  const selectTask = (id: string) => {
    setActiveTaskId(id);
  };

  // --- Computed ---
  const currentTotalTime = mode === TimerMode.FOCUS 
    ? DEFAULT_SETTINGS.focusDuration * 60 
    : mode === TimerMode.SHORT_BREAK 
        ? DEFAULT_SETTINGS.shortBreakDuration * 60 
        : DEFAULT_SETTINGS.longBreakDuration * 60;

  const bgGradient = mode === TimerMode.FOCUS 
    ? 'from-indigo-900 to-slate-900' 
    : mode === TimerMode.SHORT_BREAK 
        ? 'from-emerald-900 to-slate-900' 
        : 'from-blue-900 to-slate-900';

  return (
    <div className={`min-h-screen bg-gradient-to-br ${bgGradient} text-white transition-colors duration-500`}>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        
        {/* Header */}
        <header className="flex justify-between items-center mb-10">
            <div className="flex items-center gap-2">
                <i className="fas fa-check-circle text-indigo-400 text-2xl"></i>
                <h1 className="text-2xl font-bold tracking-tight">PomoFocus AI</h1>
            </div>
            <Button variant="glass" size="sm">
                <i className="fas fa-chart-pie mr-2"></i> Relatório
            </Button>
        </header>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left Col: Timer */}
            <div className="lg:col-span-5 flex flex-col items-center">
                <div className="bg-white/5 backdrop-blur-lg rounded-3xl p-6 w-full shadow-2xl border border-white/10">
                    
                    {/* Mode Switcher */}
                    <div className="flex justify-center gap-2 mb-6 bg-slate-900/50 p-1.5 rounded-xl">
                        <button 
                            onClick={() => switchMode(TimerMode.FOCUS)}
                            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${mode === TimerMode.FOCUS ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
                        >
                            Foco
                        </button>
                        <button 
                            onClick={() => switchMode(TimerMode.SHORT_BREAK)}
                            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${mode === TimerMode.SHORT_BREAK ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
                        >
                            Curta
                        </button>
                        <button 
                            onClick={() => switchMode(TimerMode.LONG_BREAK)}
                            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${mode === TimerMode.LONG_BREAK ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
                        >
                            Longa
                        </button>
                    </div>

                    <TimerDisplay 
                        timeLeft={timeLeft} 
                        mode={mode} 
                        totalTime={currentTotalTime} 
                    />

                    <div className="flex justify-center gap-4 mt-6">
                        <Button 
                            onClick={toggleTimer} 
                            variant="primary" 
                            size="lg"
                            className={`w-32 ${mode === TimerMode.SHORT_BREAK ? '!bg-emerald-600' : mode === TimerMode.LONG_BREAK ? '!bg-blue-600' : ''}`}
                        >
                            {isRunning ? 'Pausar' : 'Iniciar'}
                        </Button>
                        <Button onClick={resetTimer} variant="secondary" size="lg" className="w-16">
                            <i className="fas fa-redo"></i>
                        </Button>
                    </div>
                </div>

                {/* Motivation Card */}
                <div className="mt-6 w-full p-4 bg-white/5 border border-white/5 rounded-xl text-center">
                    <p className="text-indigo-200 italic font-medium">"{quote}"</p>
                </div>
            </div>

            {/* Right Col: Tasks */}
            <div className="lg:col-span-7">
                <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-xl font-bold flex items-center gap-2">
                        Tarefas
                        <span className="bg-slate-700 text-xs px-2 py-0.5 rounded-full text-slate-300">
                            {tasks.filter(t => !t.completed).length}
                        </span>
                    </h2>
                    <div className="text-sm text-slate-400">
                        {activeTaskId ? (
                            <span className="text-indigo-400 animate-pulse">
                                <i className="fas fa-play-circle mr-1"></i> Trabalhando agora
                            </span>
                        ) : 'Selecione uma tarefa'}
                    </div>
                </div>

                <SmartTaskCreator onAddTasks={addTasks} />

                <div className="space-y-3">
                    {tasks.length === 0 && (
                        <div className="text-center py-10 border-2 border-dashed border-slate-800 rounded-xl text-slate-500">
                            <i className="fas fa-clipboard-list text-4xl mb-3 opacity-50"></i>
                            <p>Sem tarefas. Adicione uma ou use a IA!</p>
                        </div>
                    )}
                    
                    {tasks.map(task => (
                        <TaskItem
                            key={task.id}
                            task={task}
                            isActive={activeTaskId === task.id}
                            onToggle={toggleTask}
                            onDelete={deleteTask}
                            onSelect={selectTask}
                        />
                    ))}
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default App;