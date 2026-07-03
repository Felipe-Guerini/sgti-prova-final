"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface Task {
  id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  category: string;
}

interface AiResult {
  priority: string;
  category: string;
  summary: string;
  justification: string;
}

export default function HomeDashboard() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const router = useRouter();

  const [aiResult, setAiResult] = useState<AiResult | null>(null);
  const [isLoadingAi, setIsLoadingAi] = useState(false);
  const [aiError, setAiError] = useState("");

  const [newTask, setNewTask] = useState({ title: "", description: "", priority: "MEDIUM", category: "Estudos" });

  const fetchTasks = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }
    try {
      const res = await fetch("/api/tasks", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setTasks(data);
        
        if (selectedTask) {
          const updated = data.find((t: Task) => t.id === selectedTask.id);
          if (updated) setSelectedTask(updated);
        }
      }
    } catch (error) {
      console.error("Erro ao buscar tarefas", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [router]);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(newTask),
      });

      if (res.ok) {
        setIsModalOpen(false);
        setNewTask({ title: "", description: "", priority: "MEDIUM", category: "Estudos" });
        fetchTasks();
      }
    } catch (error) {
      console.error("Erro ao criar tarefa", error);
    }
  };

  const handleCompleteTask = async (taskId: string) => {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: "DONE" }),
      });

      if (res.ok) {
        fetchTasks();
      }
    } catch (error) {
      console.error("Erro ao concluir tarefa", error);
    }
  };

  const handleSuggestAI = async (taskId: string) => {
    setIsLoadingAi(true);
    setAiError("");
    setAiResult(null);
    const token = localStorage.getItem("token");

    try {
      const res = await fetch(`/api/tasks/${taskId}/ai-suggest`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error("Falha ao comunicar com a IA.");
      const data = await res.json();
      setAiResult(data);
    } catch (err) {
      setAiError("Erro ao gerar sugestão da IA.");
    } finally {
      setIsLoadingAi(false);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'HIGH': return 'bg-rose-500 text-white shadow-rose-500/30';
      case 'MEDIUM': return 'bg-amber-500 text-white shadow-amber-500/30';
      case 'LOW': return 'bg-emerald-500 text-white shadow-emerald-500/30';
      default: return 'bg-slate-500 text-white';
    }
  };

  if (loading) return <div className="flex justify-center items-center h-screen bg-slate-50 dark:bg-slate-950 text-slate-500 animate-pulse font-medium text-lg">Carregando seu dashboard...</div>;

  return (
    <div className="min-h-screen p-8 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors flex">
      <div className={`transition-all duration-300 flex-1 ${selectedTask ? 'mr-[450px]' : ''}`}>
        <div className="max-w-5xl mx-auto">
          
          {/* Header com Botões */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-10 pb-6 border-b border-slate-200 dark:border-slate-800 gap-4">
            <div>
              <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">Meu Dashboard</h1>
              <p className="text-slate-500 dark:text-slate-400 mt-1">Gerencie suas tarefas no mesmo lugar com IA</p>
            </div>
            
            <div className="flex items-center gap-6">
              <button 
                onClick={() => {
                  localStorage.removeItem("token");
                  router.push("/login");
                }}
                className="text-sm font-bold text-slate-500 hover:text-rose-500 dark:text-slate-400 dark:hover:text-rose-400 transition-colors uppercase tracking-wider"
              >
                Sair
              </button>

              <button 
                onClick={() => setIsModalOpen(true)}
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-lg shadow-indigo-500/30 transition-all hover:-translate-y-0.5"
              >
                + Criar Nova Tarefa
              </button>
            </div>
          </div>
          
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {tasks.map((task) => (
              <div 
                key={task.id}
                onClick={() => {
                  setSelectedTask(task);
                  setAiResult(null);
                  setAiError("");
                }}
                className={`group flex flex-col justify-between h-full p-6 bg-white dark:bg-slate-900 rounded-2xl border shadow-sm transition-all duration-300 hover:-translate-y-1 cursor-pointer relative overflow-hidden
                  ${selectedTask?.id === task.id ? 'border-indigo-500 ring-2 ring-indigo-500/20' : 'border-slate-200 dark:border-slate-800 hover:border-indigo-500/50'}`}
              >
                <div>
                  <h2 className="font-bold text-xl mb-3 text-slate-800 dark:text-slate-100 line-clamp-2 leading-tight group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {task.title}
                  </h2>
                </div>
                
                <div className="flex justify-between items-center mt-6 pt-4 border-t border-slate-100 dark:border-slate-800/50">
                  <span className={`px-3 py-1 rounded-full text-[10px] font-bold tracking-wide 
                    ${task.status === 'DONE' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400' : 'bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400'}`}>
                    {task.status === 'DONE' ? '✓ CONCLUÍDA' : '⏳ PENDENTE'}
                  </span>
                  <span className="text-slate-400 dark:text-slate-500 font-mono text-xs font-semibold bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-md">
                    {task.priority}
                  </span>
                </div>
              </div>
            ))}

            {tasks.length === 0 && (
              <div className="col-span-full flex flex-col items-center justify-center p-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700">
                <h3 className="text-xl font-bold text-slate-700 dark:text-slate-300">Nenhuma tarefa por aqui</h3>
              </div>
            )}
          </div>
        </div>
      </div>

      {selectedTask && (
        <div className="fixed top-0 right-0 h-full w-[420px] bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl p-6 overflow-y-auto z-40 animate-in slide-in-from-right duration-300">
          <div className="flex justify-between items-center mb-6 pb-4 border-b border-slate-100 dark:border-slate-800">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Detalhes da Tarefa</span>
            <button 
              onClick={() => setSelectedTask(null)}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-sm font-semibold"
            >
              Fechar ✕
            </button>
          </div>

          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-3 leading-tight">{selectedTask.title}</h2>
          
          <div className="flex gap-2 mb-6">
            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide ${selectedTask.status === 'DONE' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400' : 'bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400'}`}>
              {selectedTask.status === 'DONE' ? 'CONCLUÍDA' : 'PENDENTE'}
            </span>
            <span className="text-xs font-mono bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-600 dark:text-slate-400">
              {selectedTask.priority}
            </span>
            <span className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-600 dark:text-slate-400">
              {selectedTask.category || "Geral"}
            </span>
          </div>

          <p className="text-slate-600 dark:text-slate-300 mb-8 text-sm leading-relaxed bg-slate-50 dark:bg-slate-800/30 p-4 rounded-xl border border-slate-100 dark:border-slate-800/50">
            {selectedTask.description || "Esta tarefa não possui descrição."}
          </p>

          <div className="space-y-3 mb-8">
            {selectedTask.status !== "DONE" && (
              <button 
                onClick={() => handleCompleteTask(selectedTask.id)}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl shadow-md shadow-emerald-500/10 transition-colors flex items-center justify-center gap-2 text-sm"
              >
                ✓ Concluir Tarefa
              </button>
            )}

            <button 
              onClick={() => handleSuggestAI(selectedTask.id)} 
              disabled={isLoadingAi}
              className="w-full py-3 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:from-slate-500 text-white font-semibold rounded-xl shadow-md transition-all flex items-center justify-center gap-2 text-sm"
            >
              {isLoadingAi ? "✨ Processando..." : "✨ Analisar com IA"}
            </button>
          </div>

          {aiError && <p className="text-red-500 text-xs mb-4">{aiError}</p>}
          
          {aiResult && (
            <div className="bg-gradient-to-br from-indigo-50/50 to-purple-50/50 dark:from-slate-800 dark:to-slate-800/50 p-5 rounded-xl border border-indigo-100 dark:border-slate-700 space-y-4 animate-in fade-in duration-300">
              <div className="flex justify-between items-center">
                <h4 className="font-bold text-indigo-900 dark:text-indigo-300 text-sm">Análise do Gemini</h4>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${getPriorityColor(aiResult.priority)}`}>
                  {aiResult.priority}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400"><strong className="text-slate-700 dark:text-slate-300">Nova Categoria:</strong> {aiResult.category}</p>
              <p className="text-xs text-slate-600 dark:text-slate-400"><strong className="text-slate-700 dark:text-slate-300">Título Sugerido:</strong> {aiResult.summary}</p>
              <p className="text-xs italic text-slate-600 dark:text-slate-400 border-l-2 border-indigo-500 pl-2">"{aiResult.justification}"</p>
            </div>
          )}
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex justify-center items-center p-4 z-50">
          <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-2xl max-w-md w-full border border-slate-200 dark:border-slate-800">
            <h2 className="text-2xl font-bold mb-6">Nova Tarefa</h2>
            <form onSubmit={handleCreateTask} className="space-y-5">
              <input type="text" placeholder="Título" required value={newTask.title} onChange={(e) => setNewTask({...newTask, title: e.target.value})} className="w-full p-3 bg-slate-50 dark:bg-slate-800 border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              <textarea placeholder="Descrição..." value={newTask.description} onChange={(e) => setNewTask({...newTask, description: e.target.value})} className="w-full p-3 bg-slate-50 dark:bg-slate-800 border rounded-xl h-24 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              <div className="flex gap-4">
                <select value={newTask.priority} onChange={(e) => setNewTask({...newTask, priority: e.target.value})} className="w-full p-3 bg-slate-50 dark:bg-slate-800 border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500">
                  <option value="LOW">Baixa</option>
                  <option value="MEDIUM">Média</option>
                  <option value="HIGH">Alta</option>
                </select>
                <input type="text" placeholder="Categoria" value={newTask.category} onChange={(e) => setNewTask({...newTask, category: e.target.value})} className="w-full p-3 bg-slate-50 dark:bg-slate-800 border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 font-medium hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors">Cancelar</button>
                <button type="submit" className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-md transition-colors font-medium">Salvar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}