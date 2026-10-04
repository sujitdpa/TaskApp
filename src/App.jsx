import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import TaskModal from './components/TaskModal';
import NeonModal from './components/NeonModal';
import AIModal from './components/AIModal';
import AICopilotDrawer from './components/AICopilotDrawer';
import ListView from './components/views/ListView';
import KanbanView from './components/views/KanbanView';
import MatrixView from './components/views/MatrixView';
import AnalyticsView from './components/views/AnalyticsView';

import { 
  getStoredNeonUrl, 
  saveStoredNeonUrl, 
  loadLocalTasks, 
  saveLocalTasks, 
  testNeonConnection, 
  initNeonSchema, 
  fetchTasksFromNeon, 
  saveTaskToNeon, 
  deleteTaskFromNeon, 
  syncAllTasksToNeon 
} from './services/neonService';

import { 
  parseNaturalLanguageTask, 
  decomposeTaskWithAI 
} from './services/geminiService';

import { 
  Search, 
  Sparkles, 
  Plus, 
  Filter, 
  MessageSquare, 
  Check, 
  AlertCircle, 
  Info, 
  Database,
  ArrowRight
} from 'lucide-react';
import confetti from 'canvas-confetti';

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [neonUrl, setNeonUrl] = useState(getStoredNeonUrl());
  const [isNeonConnected, setIsNeonConnected] = useState(false);
  const [activeView, setActiveView] = useState('list');
  const [theme, setTheme] = useState('dark');

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPriority, setSelectedPriority] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Quick Capture Input
  const [quickInput, setQuickInput] = useState('');

  // Modals & Drawers
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [isNeonModalOpen, setIsNeonModalOpen] = useState(false);
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const [isCopilotOpen, setIsCopilotOpen] = useState(false);

  // Toasts
  const [toasts, setToasts] = useState([]);

  const showToast = (message, type = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  // Initial load
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const initApp = async () => {
      // First load local tasks
      const local = loadLocalTasks();
      setTasks(local);

      // If Neon URL stored, test and load from Neon
      if (neonUrl) {
        try {
          await testNeonConnection(neonUrl);
          setIsNeonConnected(true);
          const neonData = await fetchTasksFromNeon(neonUrl);
          if (neonData && neonData.length > 0) {
            setTasks(neonData);
            saveLocalTasks(neonData);
          }
          showToast('Connected to Neon Postgres serverless cloud.', 'neon');
        } catch (e) {
          console.warn('Neon connection on startup failed:', e);
          setIsNeonConnected(false);
        }
      }
    };
    initApp();
  }, []);

  // Save tasks helper with Neon sync
  const updateTasksStateAndDB = async (newTasks, singleTaskAction = null) => {
    setTasks(newTasks);
    saveLocalTasks(newTasks);

    if (isNeonConnected && neonUrl) {
      try {
        if (singleTaskAction) {
          if (singleTaskAction.type === 'save') {
            await saveTaskToNeon(neonUrl, singleTaskAction.task);
          } else if (singleTaskAction.type === 'delete') {
            await deleteTaskFromNeon(neonUrl, singleTaskAction.id);
          }
        } else {
          await syncAllTasksToNeon(neonUrl, newTasks);
        }
      } catch (err) {
        console.error('Neon DB sync error:', err);
        showToast('Local change saved. Neon sync failed: ' + err.message, 'error');
      }
    }
  };

  // Task Actions
  const handleSaveTask = async (task) => {
    const exists = tasks.some(t => t.id === task.id);
    let updated;
    if (exists) {
      updated = tasks.map(t => t.id === task.id ? task : t);
    } else {
      updated = [task, ...tasks];
    }
    await updateTasksStateAndDB(updated, { type: 'save', task });
    showToast(exists ? 'Task updated' : 'Task created', 'success');
  };

  const handleDeleteTask = async (taskId) => {
    const updated = tasks.filter(t => t.id !== taskId);
    await updateTasksStateAndDB(updated, { type: 'delete', id: taskId });
    showToast('Task removed', 'info');
  };

  const handleToggleComplete = async (taskId) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    const isNowDone = task.status !== 'completed';
    const updatedTask = {
      ...task,
      status: isNowDone ? 'completed' : 'todo',
      completedAt: isNowDone ? new Date().toISOString() : null,
      updatedAt: new Date().toISOString()
    };
    const updated = tasks.map(t => t.id === taskId ? updatedTask : t);
    await updateTasksStateAndDB(updated, { type: 'save', task: updatedTask });
  };

  const handleUpdateStatus = async (taskId, newStatus) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    const updatedTask = {
      ...task,
      status: newStatus,
      completedAt: newStatus === 'completed' ? new Date().toISOString() : null,
      updatedAt: new Date().toISOString()
    };
    const updated = tasks.map(t => t.id === taskId ? updatedTask : t);
    await updateTasksStateAndDB(updated, { type: 'save', task: updatedTask });
  };

  const handleToggleSubtask = async (taskId, subtaskId) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    const updatedSubtasks = (task.subtasks || []).map(s => 
      s.id === subtaskId ? { ...s, completed: !s.completed } : s
    );
    const updatedTask = {
      ...task,
      subtasks: updatedSubtasks,
      updatedAt: new Date().toISOString()
    };
    const updated = tasks.map(t => t.id === taskId ? updatedTask : t);
    await updateTasksStateAndDB(updated, { type: 'save', task: updatedTask });
  };

  const handleDecomposeAI = async (task) => {
    const generated = await decomposeTaskWithAI(task);
    const updatedTask = {
      ...task,
      subtasks: [...(task.subtasks || []), ...generated],
      updatedAt: new Date().toISOString()
    };
    const updated = tasks.map(t => t.id === task.id ? updatedTask : t);
    await updateTasksStateAndDB(updated, { type: 'save', task: updatedTask });
    showToast(`AI broke "${task.title.slice(0, 24)}..." into ${generated.length} actionable steps!`, 'ai');
  };

  // Quick Natural Language Add
  const handleQuickAddSubmit = async (e) => {
    e.preventDefault();
    if (!quickInput.trim()) return;

    // Use Gemini NL task parser
    const parsed = parseNaturalLanguageTask(quickInput);

    const newTask = {
      id: `task-${Date.now()}`,
      title: parsed.title,
      description: '',
      status: 'todo',
      priority: parsed.priority,
      category: parsed.category,
      dueDate: parsed.dueDate || new Date(Date.now() + 86400000).toISOString().split('T')[0],
      estimatedMinutes: parsed.estimatedMinutes || 30,
      subtasks: [],
      aiInsights: {
        suggestedPriority: parsed.priority,
        reasoning: 'Extracted from natural language syntax'
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const updated = [newTask, ...tasks];
    await updateTasksStateAndDB(updated, { type: 'save', task: newTask });
    setQuickInput('');
    showToast(`Created: "${newTask.title}" [${newTask.priority.toUpperCase()}]`, 'success');
  };

  // Neon Modal callbacks
  const handleSaveNeonUrl = (url) => {
    setNeonUrl(url);
    saveStoredNeonUrl(url);
  };

  const handleSyncLocalToNeon = async (url) => {
    await syncAllTasksToNeon(url, tasks);
    setIsNeonConnected(true);
    handleSaveNeonUrl(url);
  };

  const handleFetchFromNeon = async (url) => {
    const neonTasks = await fetchTasksFromNeon(url);
    setTasks(neonTasks);
    saveLocalTasks(neonTasks);
    setIsNeonConnected(true);
    handleSaveNeonUrl(url);
  };

  // Filter tasks
  const filteredTasks = tasks.filter(t => {
    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = (t.title || '').toLowerCase().includes(q);
      const matchDesc = (t.description || '').toLowerCase().includes(q);
      const matchCat = (t.category || '').toLowerCase().includes(q);
      if (!matchTitle && !matchDesc && !matchCat) return false;
    }
    // Priority filter
    if (selectedPriority !== 'all' && t.priority !== selectedPriority) {
      return false;
    }
    // Category filter
    if (selectedCategory !== 'all' && t.category !== selectedCategory) {
      return false;
    }
    return true;
  });

  // Extract categories for filter
  const allCategories = Array.from(new Set(tasks.map(t => t.category || 'General')));

  return (
    <div className="app-container">
      {/* Navigation */}
      <Navbar 
        activeView={activeView}
        setActiveView={setActiveView}
        isNeonConnected={isNeonConnected}
        onOpenNeonModal={() => setIsNeonModalOpen(true)}
        onOpenAIModal={() => setIsAIModalOpen(true)}
        onOpenNewTaskModal={() => {
          setEditingTask(null);
          setIsTaskModalOpen(true);
        }}
        theme={theme}
        setTheme={setTheme}
      />

      <main className="main-content">
        {/* Hero & Quick Capture Section */}
        <section className="hero-section">
          <div className="hero-header">
            <div className="hero-title-group">
              <h1>Flow State Productivity</h1>
              <div className="hero-subtitle">
                <span>Minimalist Task System</span>
                <span>•</span>
                <span className="hero-badge-pill">
                  <Database size={12} color="var(--neon-brand)" />
                  {isNeonConnected ? 'Neon Serverless Cloud' : 'Local Offline Mode'}
                </span>
                <span className="hero-badge-pill" style={{ color: '#c084fc', borderColor: 'rgba(192, 132, 252, 0.3)' }}>
                  <Sparkles size={12} />
                  Gemini LLM (Free Direct)
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button 
                id="btn-open-matrix"
                className="btn-secondary" 
                onClick={() => setActiveView(activeView === 'matrix' ? 'list' : 'matrix')}
              >
                {activeView === 'matrix' ? 'Switch to List' : 'Eisenhower Matrix'}
              </button>

              <button 
                id="btn-hero-new-task"
                className="btn-primary"
                onClick={() => {
                  setEditingTask(null);
                  setIsTaskModalOpen(true);
                }}
              >
                <Plus size={16} strokeWidth={2.5} />
                <span>Add Task</span>
              </button>
            </div>
          </div>

          {/* Natural Language Quick Input Bar */}
          <form onSubmit={handleQuickAddSubmit} className="quick-input-card">
            <div className="quick-input-icon">
              <Sparkles size={18} />
            </div>
            <input 
              id="quick-capture-input"
              className="quick-input-field"
              type="text"
              placeholder="Quick-Add with AI: 'Deploy v2 release urgent by Friday #devops ~45m'..."
              value={quickInput}
              onChange={e => setQuickInput(e.target.value)}
            />
            <div className="quick-input-hints">
              <span className="kbd-shortcut">Enter ↵</span>
            </div>
            <button 
              id="btn-quick-add-submit"
              type="submit" 
              className="btn-primary" 
              style={{ padding: '0.5rem 0.9rem', fontSize: '0.82rem' }}
              disabled={!quickInput.trim()}
            >
              <span>Capture</span>
              <ArrowRight size={14} />
            </button>
          </form>
        </section>

        {/* Search & Filters Toolbar (in List & Kanban views) */}
        {(activeView === 'list' || activeView === 'kanban') && (
          <div className="toolbar">
            <div className="search-box">
              <Search size={15} color="var(--text-muted)" />
              <input 
                id="search-tasks-input"
                type="text" 
                placeholder="Search tasks, notes, tags..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="filter-group">
              {/* Priority Filters */}
              {['all', 'urgent', 'high', 'medium', 'low'].map(p => (
                <button 
                  key={p}
                  className={`filter-chip ${selectedPriority === p ? 'active' : ''}`}
                  onClick={() => setSelectedPriority(p)}
                >
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </button>
              ))}

              {/* Category Filter */}
              {allCategories.length > 1 && (
                <select 
                  id="category-filter-select"
                  className="form-select"
                  value={selectedCategory}
                  onChange={e => setSelectedCategory(e.target.value)}
                  style={{ padding: '0.3rem 0.7rem', fontSize: '0.8rem' }}
                >
                  <option value="all">All Categories</option>
                  {allCategories.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              )}
            </div>
          </div>
        )}

        {/* Active View Renderer */}
        {activeView === 'list' && (
          <ListView 
            tasks={filteredTasks}
            onToggleComplete={handleToggleComplete}
            onDelete={handleDeleteTask}
            onEdit={task => {
              setEditingTask(task);
              setIsTaskModalOpen(true);
            }}
            onDecomposeAI={handleDecomposeAI}
            onToggleSubtask={handleToggleSubtask}
            onOpenNewTaskModal={() => {
              setEditingTask(null);
              setIsTaskModalOpen(true);
            }}
          />
        )}

        {activeView === 'kanban' && (
          <KanbanView 
            tasks={filteredTasks}
            onToggleComplete={handleToggleComplete}
            onDelete={handleDeleteTask}
            onEdit={task => {
              setEditingTask(task);
              setIsTaskModalOpen(true);
            }}
            onDecomposeAI={handleDecomposeAI}
            onToggleSubtask={handleToggleSubtask}
            onUpdateStatus={handleUpdateStatus}
            onOpenNewTaskModal={() => {
              setEditingTask(null);
              setIsTaskModalOpen(true);
            }}
          />
        )}

        {activeView === 'matrix' && (
          <MatrixView 
            tasks={tasks}
            onToggleComplete={handleToggleComplete}
            onDelete={handleDeleteTask}
            onEdit={task => {
              setEditingTask(task);
              setIsTaskModalOpen(true);
            }}
            onDecomposeAI={handleDecomposeAI}
            onToggleSubtask={handleToggleSubtask}
          />
        )}

        {activeView === 'analytics' && (
          <AnalyticsView 
            tasks={tasks}
            isNeonConnected={isNeonConnected}
            onOpenNeonModal={() => setIsNeonModalOpen(true)}
            onOpenAIModal={() => setIsAIModalOpen(true)}
          />
        )}
      </main>

      {/* Floating AI Copilot Trigger */}
      <button 
        id="btn-floating-copilot"
        className="copilot-floating-btn"
        onClick={() => setIsCopilotOpen(true)}
        title="Open Gemini AI Productivity Copilot"
      >
        <Sparkles size={18} />
        <span>Gemini Copilot</span>
      </button>

      {/* AI Copilot Drawer */}
      <AICopilotDrawer 
        isOpen={isCopilotOpen}
        onClose={() => setIsCopilotOpen(false)}
        tasks={tasks}
        onOpenNeonModal={() => setIsNeonModalOpen(true)}
        onOpenNewTaskModal={() => {
          setIsCopilotOpen(false);
          setEditingTask(null);
          setIsTaskModalOpen(true);
        }}
      />

      {/* Task Edit/Create Modal */}
      <TaskModal 
        isOpen={isTaskModalOpen}
        onClose={() => {
          setIsTaskModalOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSaveTask}
        editingTask={editingTask}
      />

      {/* Neon Postgres Connection Modal */}
      <NeonModal 
        isOpen={isNeonModalOpen}
        onClose={() => setIsNeonModalOpen(false)}
        neonUrl={neonUrl}
        onSaveNeonUrl={handleSaveNeonUrl}
        onSyncLocalToNeon={handleSyncLocalToNeon}
        onFetchFromNeon={handleFetchFromNeon}
        isNeonConnected={isNeonConnected}
        setIsNeonConnected={setIsNeonConnected}
        showToast={showToast}
      />

      {/* Gemini AI Details Modal */}
      <AIModal 
        isOpen={isAIModalOpen}
        onClose={() => setIsAIModalOpen(false)}
        showToast={showToast}
      />

      {/* Toast Notifications */}
      <div className="toast-container">
        {toasts.map(toast => (
          <div key={toast.id} className={`toast ${toast.type}`}>
            {toast.type === 'success' && <Check size={16} color="var(--status-completed)" />}
            {toast.type === 'error' && <AlertCircle size={16} color="var(--priority-urgent)" />}
            {toast.type === 'neon' && <Database size={16} color="var(--neon-brand)" />}
            {toast.type === 'ai' && <Sparkles size={16} color="#c084fc" />}
            {toast.type === 'info' && <Info size={16} color="var(--accent-primary)" />}
            <span>{toast.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
