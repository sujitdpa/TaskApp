import React from 'react';
import { 
  CheckSquare, 
  Kanban, 
  Grid2X2, 
  BarChart3, 
  Database, 
  Sparkles, 
  Plus, 
  Sun, 
  Moon,
  Layers
} from 'lucide-react';

export default function Navbar({ 
  activeView, 
  setActiveView, 
  isNeonConnected, 
  onOpenNeonModal, 
  onOpenAIModal, 
  onOpenNewTaskModal,
  theme,
  setTheme
}) {
  return (
    <header className="navbar">
      <div className="nav-brand" onClick={() => setActiveView('list')}>
        <div className="nav-brand-logo">
          <Layers size={20} strokeWidth={2.4} />
        </div>
        <div className="nav-brand-title">AuraTask</div>
        <span className="nav-brand-tag">Minimal AI</span>
      </div>

      <nav className="nav-center">
        <button 
          id="nav-view-list"
          className={`nav-view-btn ${activeView === 'list' ? 'active' : ''}`}
          onClick={() => setActiveView('list')}
          title="List View (Tasks & Subtasks)"
        >
          <CheckSquare size={16} />
          <span>List</span>
        </button>

        <button 
          id="nav-view-kanban"
          className={`nav-view-btn ${activeView === 'kanban' ? 'active' : ''}`}
          onClick={() => setActiveView('kanban')}
          title="Kanban Board"
        >
          <Kanban size={16} />
          <span>Board</span>
        </button>

        <button 
          id="nav-view-matrix"
          className={`nav-view-btn ${activeView === 'matrix' ? 'active' : ''}`}
          onClick={() => setActiveView('matrix')}
          title="Eisenhower Priority Matrix"
        >
          <Grid2X2 size={16} />
          <span>Matrix</span>
        </button>

        <button 
          id="nav-view-analytics"
          className={`nav-view-btn ${activeView === 'analytics' ? 'active' : ''}`}
          onClick={() => setActiveView('analytics')}
          title="Productivity Insights & Daily Brief"
        >
          <BarChart3 size={16} />
          <span>Insights</span>
        </button>
      </nav>

      <div className="nav-actions">
        {/* Neon Postgres Status Button */}
        <button 
          id="btn-open-neon-modal"
          className={`nav-badge-btn nav-badge-neon ${isNeonConnected ? 'connected' : ''}`}
          onClick={onOpenNeonModal}
          title="Configure Neon Serverless Postgres"
        >
          <div className="pulse-dot"></div>
          <Database size={15} />
          <span>{isNeonConnected ? 'Neon: Live' : 'Connect Neon'}</span>
        </button>

        {/* Gemini AI Status Button */}
        <button 
          id="btn-open-ai-modal"
          className="nav-badge-btn nav-badge-gemini"
          onClick={onOpenAIModal}
          title="Gemini Free Direct Connectivity (No API Key Required)"
        >
          <Sparkles size={15} />
          <span>Gemini AI (Free)</span>
        </button>

        {/* Theme Toggle Button */}
        <button 
          id="btn-toggle-theme"
          className="icon-action-btn"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
          style={{ padding: '0.5rem', borderRadius: '50%' }}
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* Quick Add Button */}
        <button 
          id="btn-navbar-new-task"
          className="btn-primary"
          onClick={onOpenNewTaskModal}
          style={{ padding: '0.45rem 0.95rem', fontSize: '0.85rem' }}
        >
          <Plus size={16} strokeWidth={2.5} />
          <span>New Task</span>
        </button>
      </div>
    </header>
  );
}
