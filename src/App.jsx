import React, { useState, useEffect, useRef } from 'react';
import TaskItem from './components/TaskItem';
import VoiceBanner from './components/VoiceBanner';
import SettingsModal from './components/SettingsModal';

import { 
  getStoredNeonUrl, 
  saveStoredNeonUrl, 
  loadLocalTasks, 
  saveLocalTasks, 
  testNeonConnection, 
  fetchTasksFromNeon, 
  saveTaskToNeon, 
  deleteTaskFromNeon, 
  syncAllTasksToNeon 
} from './services/neonService';

import { processVoiceNote, getStoredGeminiKey, detectGeminiNano } from './services/geminiService';
import { createSpeechRecognizer, isSpeechRecognitionSupported } from './services/voiceService';

import { 
  Mic, 
  MicOff, 
  Search, 
  Settings, 
  Sun, 
  Moon, 
  Sparkles, 
  ArrowUp,
  X
} from 'lucide-react';

export default function App() {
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

  // Settings & Neon
  const [neonUrl, setNeonUrl] = useState(getStoredNeonUrl());
  const [isNeonConnected, setIsNeonConnected] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Gemini state indicator
  const [hasRealGemini, setHasRealGemini] = useState(false);

  // Simple Toast
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  // Sync theme to DOM & localStorage
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('auratask_theme', theme);
    } catch (e) {
      console.warn('Failed to save theme in localStorage', e);
    }
  }, [theme]);

  // Initial load
  useEffect(() => {
    const init = async () => {
      const local = loadLocalTasks();
      setTasks(local);

      // Check Gemini connection
      if (getStoredGeminiKey()) {
        setHasRealGemini(true);
      } else {
        detectGeminiNano().then(nano => {
          if (nano.supported && nano.available) {
            setHasRealGemini(true);
          }
        });
      }

      // Check Neon DB
      if (neonUrl) {
        try {
          await testNeonConnection(neonUrl);
          setIsNeonConnected(true);
          const cloud = await fetchTasksFromNeon(neonUrl);
          if (cloud && cloud.length > 0) {
            setTasks(cloud);
            saveLocalTasks(cloud);
          }
        } catch (e) {
          setIsNeonConnected(false);
        }
      }
    };
    init();
  }, []);

  // Update tasks helper
  const updateTasks = async (newTasks, action = null) => {
    setTasks(newTasks);
    saveLocalTasks(newTasks);

    if (isNeonConnected && neonUrl) {
      try {
        if (action?.type === 'save') {
          await saveTaskToNeon(neonUrl, action.task);
        } else if (action?.type === 'delete') {
          await deleteTaskFromNeon(neonUrl, action.id);
        } else {
          await syncAllTasksToNeon(neonUrl, newTasks);
        }
      } catch (err) {
        console.warn('Neon sync warning:', err);
      }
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
          <div className="header-subtitle">
            {activeCount === 0 ? 'All caught up' : `${activeCount} pending`}
            {isNeonConnected && ' • Synced'}
          </div>
        </div>

        <div className="header-actions">
          {/* Quick 1-Tap Light/Dark Toggle (Persistent) */}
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

          {/* Settings / Cloud / AI Modal */}
          <button 
            className="icon-btn" 
            onClick={() => setIsSettingsOpen(true)}
            title="Settings & Cloud Sync"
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
                : 'Tap the microphone below to add your first voice note or type a task.'}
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

      {/* Settings & Cloud Sync Modal */}
      <SettingsModal 
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        theme={theme}
        setTheme={setTheme}
        neonUrl={neonUrl}
        onSaveNeonUrl={(url) => {
          setNeonUrl(url);
          saveStoredNeonUrl(url);
        }}
        isNeonConnected={isNeonConnected}
        setIsNeonConnected={setIsNeonConnected}
        tasks={tasks}
        showToast={showToast}
      />
    </div>
  );
}
