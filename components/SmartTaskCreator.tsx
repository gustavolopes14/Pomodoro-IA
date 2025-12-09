import React, { useState } from 'react';
import { generateSubtasks } from '../services/geminiService';
import { Button } from './Button';

interface SmartTaskCreatorProps {
  onAddTasks: (titles: string[]) => void;
}

export const SmartTaskCreator: React.FC<SmartTaskCreatorProps> = ({ onAddTasks }) => {
  const [input, setInput] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleManualAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    onAddTasks([input]);
    setInput('');
  };

  const handleSmartBreakdown = async () => {
    if (!input.trim()) return;
    setLoading(true);
    const subtasks = await generateSubtasks(input);
    if (subtasks.length > 0) {
        onAddTasks(subtasks);
        setInput('');
        setIsExpanded(false);
    }
    setLoading(false);
  };

  return (
    <div className="w-full mb-6">
        {!isExpanded ? (
            <button 
                onClick={() => setIsExpanded(true)}
                className="w-full py-4 border-2 border-dashed border-slate-700 rounded-xl text-slate-400 font-medium hover:border-indigo-500 hover:text-indigo-400 hover:bg-slate-800/50 transition-all flex items-center justify-center gap-2"
            >
                <i className="fas fa-plus"></i> Adicionar Tarefa
            </button>
        ) : (
            <div className="bg-slate-800 rounded-xl p-4 shadow-xl border border-slate-700 animation-fade-in">
                <form onSubmit={handleManualAdd}>
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Em que você vai trabalhar?"
                        className="w-full bg-slate-900 text-white placeholder-slate-500 px-4 py-3 rounded-lg border border-slate-700 focus:outline-none focus:border-indigo-500 mb-3"
                        autoFocus
                    />
                    <div className="flex justify-between items-center">
                        <Button 
                            type="button" 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => setIsExpanded(false)}
                        >
                            Cancelar
                        </Button>
                        <div className="flex gap-2">
                            <Button 
                                type="button" 
                                variant="secondary" 
                                size="sm"
                                onClick={handleSmartBreakdown}
                                isLoading={loading}
                                disabled={!input.trim()}
                                title="Usar IA para quebrar em sub-tarefas"
                            >
                                <i className="fas fa-magic text-indigo-400"></i> Smart Plan
                            </Button>
                            <Button 
                                type="submit" 
                                variant="primary" 
                                size="sm"
                                disabled={!input.trim()}
                            >
                                Salvar
                            </Button>
                        </div>
                    </div>
                </form>
            </div>
        )}
    </div>
  );
};