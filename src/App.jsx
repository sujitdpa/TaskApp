import React, { useState, useEffect, useRef } from 'react';
import TaskItem from './components/TaskItem';
import VoiceBanner from './components/VoiceBanner';
import SettingsModal from './components/SettingsModal';
import GoogleAuthButton from './components/GoogleAuthButton';

import { 
  fetchTasksFromNeon, 
  saveTaskToNeon, 
  toggleTaskCompleteInNeon,
  deleteTaskFromNeon,
  saveIdeaToNeon,
  testNeonConnection
} from './services/neonService';

import { getCurrentUser, initializeGoogleAuth } from './services/authService';
import { processVoiceNote } from './services/geminiService';
import { createSpeechRecognizer, isSpeechRecognitionSupported } from './services/voiceService';

import CareerPlannerView from './components/CareerPlannerView';
import IdeationHubView from './components/IdeationHubView';
import QRScannerModal from './components/QRScannerModal';
import QRGeneratorModal from './components/QRGeneratorModal';
import DelegateModal from './components/DelegateModal';
import VoiceCanonicalDrawer from './components/VoiceCanonicalDrawer';

import { 
  Mic, 
  MicOff, 
  Search, 
  Settings, 
  Sun, 
  Moon, 
  ArrowUp, 
  X, 
  Database, 
  Loader2, 
  CheckSquare, 
  Compass,
  Lightbulb,
  QrCode,
  Sparkles
} from 'lucide-react';

export default function App() {
  // Google Authenticated User
  const [user, setUser] = useState(() => getCurrentUser());

  // View Mode: 'tasks' | 'ideation' | 'career'
  const [viewMode, setViewMode] = useState('ideation'); // Default to Ideation Hub flagship!

  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all'); // 'today' | 'all' | 'done'

  // Modals for QR & Voice
  const [isQRScannerOpen, setIsQRScannerOpen] = useState(false);
  const [isVoiceDrawerOpen, setIsVoiceDrawerOpen] = useState(false);
  const [taskForQR, setTaskForQR] = useState(null);
  const [taskForDelegate, setTaskForDelegate] = useState(null);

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

  // Settings Modal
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

  // Load tasks directly from Neon PostgreSQL (no local storage)
  const loadTasksFromNeon = async (currentUser) => {
    setIsLoading(true);
    const userId = currentUser ? currentUser.id : 'guest';
    try {
      const neonTasks = await fetchTasksFromNeon(userId);
      setTasks(neonTasks || []);
    } catch (err) {
      console.error('Failed to load tasks from Neon:', err);
      showToast('Error connecting to Neon database. Please check your network.');
    } finally {
      setIsLoading(false);
    }
  };

  // App initialization
  useEffect(() => {
    initializeGoogleAuth((authenticatedUser) => {
      setUser(authenticatedUser);
      loadTasksFromNeon(authenticatedUser);
      showToast(`Welcome, ${authenticatedUser.name}!`);
    });

    loadTasksFromNeon(user);
  }, []);

  // When user signs in or out
  const handleAuthChange = (newUser) => {
    setUser(newUser);
    loadTasksFromNeon(newUser);
  };

  // Add Task directly to Neon Database
  const handleAddTask = async (textToAdd, explicitDueDate = '') => {
    const raw = (textToAdd || inputText).trim();
    if (!raw) return;

    const processed = processVoiceNote(raw);
    const userId = user ? user.id : 'guest';

    const newTask = {
      id: `task-${Date.now()}`,
      userId,
      title: processed.title,
      note: processed.note,
      completed: false,
      dueDate: explicitDueDate || processed.dueDate || (activeTab === 'today' ? new Date().toISOString().split('T')[0] : ''),
      steps: [],
      createdAt: new Date().toISOString()
    };

    // Optimistic UI update
    setTasks(prev => [newTask, ...prev]);
    setInputText('');
    setVoiceTranscript('');
    setIsRecordingVoice(false);

    try {
      await saveTaskToNeon(newTask, userId);
      showToast('Saved to Neon Postgres');
    } catch (err) {
      showToast('Failed to save to Neon database.');
      // Revert if database save failed
      setTasks(prev => prev.filter(t => t.id !== newTask.id));
    }
  };

  // Ingest Canonical Task from QR Scanner or Voice Drawer
  const handleIngestCanonicalTask = async (canonTask) => {
    const userId = user ? user.id : 'guest';
    const newTask = {
      id: canonTask.id || `task-${Date.now()}`,
      userId,
      title: canonTask.title,
      note: canonTask.note || '',
      completed: false,
      dueDate: canonTask.dueDate || '',
      delegate: canonTask.delegate,
      steps: canonTask.steps || [],
      priority: canonTask.priority || 'medium',
      createdAt: new Date().toISOString()
    };

    setTasks(prev => [newTask, ...prev]);
    showToast('Canonical task saved to Neon Postgres');

    try {
      await saveTaskToNeon(newTask, userId);
    } catch (err) {
      showToast('Error saving canonical task to Neon');
    }
  };

  // Ingest Idea from QR Scanner into Ideation Hub
  const handleIngestIdea = async (idea) => {
    const userId = user ? user.id : 'guest';
    try {
      await saveIdeaToNeon(idea, userId);
      setViewMode('ideation');
      showToast('Idea ingested into Ideation Hub in Neon Postgres!');
    } catch (err) {
      showToast('Error saving idea to Neon');
    }
  };

  // Toggle Complete directly in Neon Database
  const handleToggleComplete = async (taskId) => {
    const target = tasks.find(t => t.id === taskId);
    if (!target) return;
    const isNowDone = !target.completed;

    // Optimistic UI update
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, completed: isNowDone } : t));

    try {
      await toggleTaskCompleteInNeon(taskId, isNowDone);
    } catch (err) {
      showToast('Error updating task in Neon.');
      // Revert
      setTasks(prev => prev.map(t => t.id === taskId ? { ...t, completed: !isNowDone } : t));
    }
  };

  // Delete Task directly from Neon Database
  const handleDeleteTask = async (taskId) => {
    const backup = [...tasks];
    setTasks(prev => prev.filter(t => t.id !== taskId));

    try {
      await deleteTaskFromNeon(taskId);
      showToast('Deleted from Neon Postgres');
    } catch (err) {
      showToast('Error deleting task from Neon.');
      setTasks(backup);
    }
  };

  // Update Task (e.g. sub-steps) directly in Neon Database
  const handleUpdateTask = async (updatedTask) => {
    const userId = user ? user.id : 'guest';
    setTasks(prev => prev.map(t => t.id === updatedTask.id ? updatedTask : t));

    try {
      await saveTaskToNeon(updatedTask, userId);
    } catch (err) {
      showToast('Error updating task in Neon.');
    }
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
          <div className="header-title">
            {viewMode === 'ideation' ? 'Ideation Hub' : (viewMode === 'tasks' ? 'Tasks' : 'Career Planner')}
          </div>
          <div className="header-subtitle" style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            {viewMode === 'ideation' ? (
              <>
                <span>10-Stage Shared Ecosystem</span>
                <span>•</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#10b981', fontWeight: 600 }}>
                  <Database size={11} />
                  <span>Neon Database</span>
                </span>
              </>
            ) : viewMode === 'tasks' ? (
              <>
                <span>{isLoading ? 'Loading from Neon...' : (activeCount === 0 ? 'All caught up' : `${activeCount} pending`)}</span>
                <span>•</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#10b981', fontWeight: 600 }}>
                  <Database size={11} />
                  <span>Neon Database</span>
                </span>
              </>
            ) : (
              <>
                <span>Career Trajectory & Roadmaps</span>
                <span>•</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#10b981', fontWeight: 600 }}>
                  <Database size={11} />
                  <span>Neon Sync Active</span>
                </span>
              </>
            )}
          </div>
        </div>

        <div className="header-actions">
          {/* Quick QR Scanner Button */}
          <button 
            className="icon-btn" 
            onClick={() => setIsQRScannerOpen(true)}
            title="Scan QR Code / Instructions"
          >
            <QrCode size={16} />
          </button>

          {/* Quick Voice Ingest Drawer Button */}
          <button 
            className="icon-btn" 
            onClick={() => setIsVoiceDrawerOpen(true)}
            title="Voice Ingest & Canonicalize"
          >
            <Mic size={16} />
          </button>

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

          {/* Search Toggle (in tasks mode) */}
          {viewMode === 'tasks' && (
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
          )}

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

      {/* Top Segmented Mode Switcher (3 Verticals) */}
      <div className="header-mode-nav">
        <button 
          className={`header-mode-btn ${viewMode === 'ideation' ? 'active' : ''}`}
          onClick={() => setViewMode('ideation')}
        >
          <Lightbulb size={15} />
          <span>Ideation Hub</span>
          <span style={{ fontSize: '0.68rem', padding: '1px 6px', borderRadius: 'var(--radius-full)', background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b', fontWeight: 700 }}>10 Stages</span>
        </button>

        <button 
          className={`header-mode-btn ${viewMode === 'tasks' ? 'active' : ''}`}
          onClick={() => setViewMode('tasks')}
        >
          <CheckSquare size={15} />
          <span>Tasks</span>
          <span className="header-mode-count">{activeCount}</span>
        </button>

        <button 
          className={`header-mode-btn ${viewMode === 'career' ? 'active' : ''}`}
          onClick={() => setViewMode('career')}
        >
          <Compass size={15} />
          <span>Career Planner</span>
          <span style={{ fontSize: '0.68rem', padding: '1px 6px', borderRadius: 'var(--radius-full)', background: 'rgba(16, 185, 129, 0.15)', color: '#10b981', fontWeight: 700 }}>AI</span>
        </button>
      </div>

      {/* VERTICAL 1: IDEATION HUB */}
      {viewMode === 'ideation' && (
        <IdeationHubView
          user={user}
          showToast={showToast}
          onOpenQRScanner={() => setIsQRScannerOpen(true)}
          onOpenVoiceDrawer={() => setIsVoiceDrawerOpen(true)}
          onSwitchToTasks={() => {
            setViewMode('tasks');
            loadTasksFromNeon(user);
          }}
        />
      )}

      {/* VERTICAL 2: CAREER PLANNER */}
      {viewMode === 'career' && (
        <CareerPlannerView
          user={user}
          showToast={showToast}
          onSwitchToTasks={() => {
            setViewMode('tasks');
            loadTasksFromNeon(user);
          }}
          onRoadmapSaved={() => {
            loadTasksFromNeon(user);
          }}
        />
      )}

      {/* VERTICAL 3: DAILY TASKS & CANONICAL WORKFLOW */}
      {viewMode === 'tasks' && (
        <>
          {/* Search Input Bar (when opened) */}
          {searchOpen && (
            <div style={{ marginBottom: '1rem' }}>
              <input 
                className="modal-input"
                type="text"
                placeholder="Search your tasks in Neon..."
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

          {/* Task List (Direct from Neon Postgres) */}
          <main className="task-list">
            {isLoading ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '4rem 1rem', gap: '0.6rem', color: 'var(--text-muted)' }}>
                <Loader2 size={24} className="animate-spin" color="var(--text)" />
                <span style={{ fontSize: '0.85rem' }}>Loading from Neon Postgres...</span>
              </div>
            ) : (
              filteredTasks.map(task => (
                <TaskItem 
                  key={task.id}
                  task={task}
                  onToggleComplete={handleToggleComplete}
                  onDelete={handleDeleteTask}
                  onUpdateTask={handleUpdateTask}
                  onOpenQR={(t) => setTaskForQR(t)}
                  onOpenDelegate={(t) => setTaskForDelegate(t)}
                />
              ))
            )}

            {!isLoading && filteredTasks.length === 0 && (
              <div className="empty-state">
                <div className="empty-title">
                  {activeTab === 'done' ? 'No completed tasks yet' : 'No tasks in database'}
                </div>
                <div className="empty-desc">
                  {activeTab === 'done' 
                    ? 'Check off tasks to mark them complete in Neon.' 
                    : 'Tap the microphone below to add a voice note, or type a task to save directly to Neon Postgres.'}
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
                title="Add task directly to Neon"
              >
                <ArrowUp size={18} strokeWidth={2.5} />
              </button>
            </form>
          </div>
        </>
      )}

      {/* QR Instruction Scanner Modal */}
      <QRScannerModal 
        isOpen={isQRScannerOpen}
        onClose={() => setIsQRScannerOpen(false)}
        onIngestTask={handleIngestCanonicalTask}
        onIngestIdea={handleIngestIdea}
        showToast={showToast}
      />

      {/* Task QR Generator Modal */}
      <QRGeneratorModal 
        isOpen={Boolean(taskForQR)}
        onClose={() => setTaskForQR(null)}
        item={taskForQR}
        type="task"
        showToast={showToast}
      />

      {/* Task Delegate Assignment Modal */}
      <DelegateModal 
        isOpen={Boolean(taskForDelegate)}
        onClose={() => setTaskForDelegate(null)}
        targetItem={taskForDelegate}
        currentDelegate={taskForDelegate?.delegate}
        onSelectDelegate={(newDelegate) => {
          if (taskForDelegate) {
            handleUpdateTask({ ...taskForDelegate, delegate: newDelegate });
          }
          setTaskForDelegate(null);
        }}
        showToast={showToast}
      />

      {/* Voice Instruction Canonical Drawer */}
      <VoiceCanonicalDrawer 
        isOpen={isVoiceDrawerOpen}
        onClose={() => setIsVoiceDrawerOpen(false)}
        onSaveCanonicalTask={handleIngestCanonicalTask}
        showToast={showToast}
      />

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
