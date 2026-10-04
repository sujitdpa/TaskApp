import React, { useState, useEffect, useRef } from 'react';
import TaskItem from './components/TaskItem';
import VoiceBanner from './components/VoiceBanner';
import SettingsModal from './components/SettingsModal';
import GoogleAuthButton from './components/GoogleAuthButton';

import { 
  initInternalNeon,
  loadLocalTasks, 
  saveLocalTasks, 
  fetchTasksFromNeon, 
  saveTaskToNeon, 
  deleteTaskFromNeon, 
  syncAllTasksToNeon 
} from './services/neonService';

import { getCurrentUser, initializeGoogleAuth } from './services/authService';
import { processVoiceNote } from './services/geminiService';
import { createSpeechRecognizer, isSpeechRecognitionSupported } from './services/voiceService';

import { 
  Mic, 
  MicOff, 
  Search, 
  Settings, 
  Sun, 
  Moon, 
  ArrowUp,
  X,
  CloudCheck,
  Cloud
} from 'lucide-react';

export default function App() {
  // Google Authenticated User
  const [user, setUser] = useState(() => getCurrentUser());

  const [tasks, setTasks] = useState([]);
  const [activeTab, setActiveTab] = useState('all'); // 'today' | 'all' | 'done'

  // Persistent Light & Dark Theme
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('auratask_theme') || 'dark';
    } catch (e) {
      return 'dark';
    }
  });

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Input & Voice state
  const [inputText, setInputText] = useState('');
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const recognizerRef = useRef(null);

  // Settings
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Toast
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  // Sync theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('auratask_theme', theme);
    } catch (e) {}
  }, [theme]);

  // Load and auto-sync tasks for current user
  const loadTasksForUser = async (currentUser) => {
    const userId = currentUser ? currentUser.id : 'guest';
    const local = loadLocalTasks(userId);
    setTasks(local);

    // Auto-connect to Neon Postgres internally in the background
    try {
      await initInternalNeon();
      const cloudTasks = await fetchTasksFromNeon(userId);
      if (cloudTasks && cloudTasks.length > 0) {
        setTasks(cloudTasks);
        saveLocalTasks(cloudTasks, userId);
      } else if (local.length > 0) {
        // Sync local starter tasks to Neon automatically
        await syncAllTasksToNeon(local, userId);
      }
    } catch (e) {
      console.warn('Neon internal auto-sync notice:', e);
    }
  };

  // App initialization
  useEffect(() => {
    initializeGoogleAuth((authenticatedUser) => {
      setUser(authenticatedUser);
      loadTasksForUser(authenticatedUser);
      showToast(`Welcome, ${authenticatedUser.name}!`);
    });

    loadTasksForUser(user);
  }, []);

  // When user signs in or out
  const handleAuthChange = (newUser) => {
    setUser(newUser);
    loadTasksForUser(newUser);
  };

  // Update tasks helper (with automatic internal Neon cloud sync)
  const updateTasks = async (newTasks, action = null) => {
    const userId = user ? user.id : 'guest';
    setTasks(newTasks);
    saveLocalTasks(newTasks, userId);

    // Save directly to Neon Postgres internally
    try {
      if (action?.type === 'save') {
        await saveTaskToNeon(action.task, userId);
      } else if (action?.type === 'delete') {
        await deleteTaskFromNeon(action.id);
      } else {
        await syncAllTasksToNeon(newTasks, userId);
      }
    } catch (err) {
      console.warn('Neon cloud sync note:', err);
    }
  };

  // Add Task
  const handleAddTask = async (textToAdd, explicitDueDate = '') => {
    const raw = (textToAdd || inputText).trim();
    if (!raw) return;

    const processed = processVoiceNote(raw);

    const newTask = {
      id: `task-${Date.now()}`,
      title: processed.title,
      note: processed.note,
      completed: false,
      dueDate: explicitDueDate || processed.dueDate || (activeTab === 'today' ? new Date().toISOString().split('T')[0] : ''),
      steps: [],
      createdAt: new Date().toISOString()
    };

    const updated = [newTask, ...tasks];
    await updateTasks(updated, { type: 'save', task: newTask });
    setInputText('');
    setVoiceTranscript('');
    setIsRecordingVoice(false);
    showToast('Task added');
  };

  // Toggle Complete
  const handleToggleComplete = async (taskId) => {
    const target = tasks.find(t => t.id === taskId);
    if (!target) return;
    const isNowDone = !target.completed;
    const updatedTask = {
      ...target,
      completed: isNowDone,
      completedAt: isNowDone ? new Date().toISOString() : null
    };
    const updated = tasks.map(t => t.id === taskId ? updatedTask : t);
    await updateTasks(updated, { type: 'save', task: updatedTask });
  };

  // Delete Task
  const handleDeleteTask = async (taskId) => {
    const updated = tasks.filter(t => t.id !== taskId);
    await updateTasks(updated, { type: 'delete', id: taskId });
    showToast('Task deleted');
  };

  // Update Task (e.g. sub-steps)
  const handleUpdateTask = async (updatedTask) => {
    const updated = tasks.map(t => t.id === updatedTask.id ? updatedTask : t);
    await updateTasks(updated, { type: 'save', task: updatedTask });
  };

  // Voice Note Recording
  const handleToggleVoice = () => {
    if (isRecordingVoice) {
      if (recognizerRef.current) {
        recognizerRef.current.stop();
      }
      setIsRecordingVoice(false);
      if (voiceTranscript.trim()) {
        handleAddTask(voiceTranscript);
      }
      return;
    }

    if (!isSpeechRecognitionSupported()) {
      alert("Voice speech recognition is not supported in this browser. Try Google Chrome or Safari.");
      return;
    }

    setVoiceTranscript('');
    setIsRecordingVoice(true);

    const recognizer = createSpeechRecognizer({
      onStart: () => {
        setIsRecordingVoice(true);
      },
      onResult: (text) => {
        setVoiceTranscript(text);
        setInputText(text);
      },
      onEnd: () => {
        setIsRecordingVoice(false);
      },
      onError: (err) => {
        console.warn('Speech recognition error:', err);
        setIsRecordingVoice(false);
      }
    });

    if (recognizer) {
      recognizerRef.current = recognizer;
      try {
        recognizer.start();
      } catch (e) {
        setIsRecordingVoice(false);
      }
    }
  };

  const handleStopVoiceAndAdd = () => {
    if (recognizerRef.current) {
      recognizerRef.current.stop();
    }
    setIsRecordingVoice(false);
    if (voiceTranscript.trim() || inputText.trim()) {
      handleAddTask(voiceTranscript || inputText);
    }
  };

  const handleCancelVoice = () => {
    if (recognizerRef.current) {
      recognizerRef.current.stop();
    }
    setIsRecordingVoice(false);
    setVoiceTranscript('');
    setInputText('');
  };

  // Filter tasks
  const todayDate = new Date().toISOString().split('T')[0];

  const filteredTasks = tasks.filter(t => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      if (!t.title.toLowerCase().includes(q) && !(t.note || '').toLowerCase().includes(q)) {
        return false;
      }
    }

    if (activeTab === 'today') {
      return !t.completed && (t.dueDate === todayDate || !t.dueDate);
    }
    if (activeTab === 'done') {
      return t.completed;
    }
    return !t.completed;
  });

  const activeCount = tasks.filter(t => !t.completed).length;
  const todayCount = tasks.filter(t => !t.completed && (t.dueDate === todayDate || !t.dueDate)).length;
  const doneCount = tasks.filter(t => t.completed).length;

  return (
    <div className="app-shell">
      {/* Toast Notification */}
      {toast && <div className="toast-msg">{toast}</div>}

      {/* Header */}
      <header className="header">
        <div>
          <div className="header-title">Tasks</div>
          <div className="header-subtitle" style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <span>{activeCount === 0 ? 'All caught up' : `${activeCount} pending`}</span>
            <span>•</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
              <Cloud size={11} />
              <span>Neon Synced</span>
            </span>
          </div>
        </div>

        <div className="header-actions">
          {/* Google Auth Button or Avatar */}
          <GoogleAuthButton 
            user={user} 
            onAuthChange={handleAuthChange} 
            showToast={showToast} 
          />

          {/* Quick 1-Tap Light/Dark Toggle */}
          <button 
            className="icon-btn" 
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          {/* Search Toggle */}
          <button 
            className="icon-btn" 
            onClick={() => {
              setSearchOpen(!searchOpen);
              if (searchOpen) setSearchQuery('');
            }}
            title="Search tasks"
          >
            {searchOpen ? <X size={16} /> : <Search size={16} />}
          </button>

          {/* Settings */}
          <button 
            className="icon-btn" 
            onClick={() => setIsSettingsOpen(true)}
            title="Settings & Accounts"
          >
            <Settings size={16} />
          </button>
        </div>
      </header>

      {/* Search Input Bar (when opened) */}
      {searchOpen && (
        <div style={{ marginBottom: '1rem' }}>
          <input 
            className="modal-input"
            type="text"
            placeholder="Search your tasks..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            autoFocus
          />
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="tabs">
        <button 
          className={`tab-btn ${activeTab === 'all' ? 'active' : ''}`}
          onClick={() => setActiveTab('all')}
        >
          <span>All</span>
          <span className="tab-count">{activeCount}</span>
        </button>

        <button 
          className={`tab-btn ${activeTab === 'today' ? 'active' : ''}`}
          onClick={() => setActiveTab('today')}
        >
          <span>Today</span>
          <span className="tab-count">{todayCount}</span>
        </button>

        <button 
          className={`tab-btn ${activeTab === 'done' ? 'active' : ''}`}
          onClick={() => setActiveTab('done')}
        >
          <span>Done</span>
          <span className="tab-count">{doneCount}</span>
        </button>
      </div>

      {/* Voice Recognition Active Banner */}
      <VoiceBanner 
        isListening={isRecordingVoice}
        transcript={voiceTranscript}
        onStop={handleStopVoiceAndAdd}
        onCancel={handleCancelVoice}
      />

      {/* Task List */}
      <main className="task-list">
        {filteredTasks.map(task => (
          <TaskItem 
            key={task.id}
            task={task}
            onToggleComplete={handleToggleComplete}
            onDelete={handleDeleteTask}
            onUpdateTask={handleUpdateTask}
          />
        ))}

        {filteredTasks.length === 0 && (
          <div className="empty-state">
            <div className="empty-title">
              {activeTab === 'done' ? 'No completed tasks yet' : 'No tasks here'}
            </div>
            <div className="empty-desc">
              {activeTab === 'done' 
                ? 'Check off tasks to archive them here.' 
                : 'Tap the microphone below to add a voice note, or type a task.'}
            </div>
          </div>
        )}
      </main>

      {/* Sticky Bottom Capture Bar */}
      <div className="bottom-bar">
        <form 
          className="bottom-container" 
          onSubmit={(e) => { e.preventDefault(); handleAddTask(); }}
        >
          {/* Prominent Voice Note Microphone Button */}
          <button 
            type="button"
            className={`voice-btn ${isRecordingVoice ? 'recording' : ''}`}
            onClick={handleToggleVoice}
            title={isRecordingVoice ? 'Tap to finish voice note' : 'Tap to speak a voice note'}
          >
            {isRecordingVoice ? <MicOff size={18} /> : <Mic size={18} />}
          </button>

          {/* Quick-Add Text Input */}
          <input 
            className="bottom-input"
            type="text"
            placeholder={isRecordingVoice ? 'Listening to voice...' : 'Type or tap mic to speak...'}
            value={inputText}
            onChange={e => setInputText(e.target.value)}
          />

          {/* Submit / Add Button */}
          <button 
            type="submit" 
            className="submit-btn"
            disabled={!inputText.trim() && !isRecordingVoice}
            title="Add task"
          >
            <ArrowUp size={18} strokeWidth={2.5} />
          </button>
        </form>
      </div>

      {/* Settings Modal */}
      <SettingsModal 
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        theme={theme}
        setTheme={setTheme}
        user={user}
        onAuthChange={handleAuthChange}
        showToast={showToast}
      />
    </div>
  );
}
