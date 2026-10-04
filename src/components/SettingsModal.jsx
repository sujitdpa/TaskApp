import React, { useState, useEffect } from 'react';
import { X, Moon, Sun, Cloud, Check, Loader2, Sparkles, ExternalLink, Zap } from 'lucide-react';
import { testNeonConnection, initNeonSchema, syncAllTasksToNeon } from '../services/neonService';
import { 
  getStoredGeminiKey, 
  saveStoredGeminiKey, 
  testGeminiConnection, 
  detectGeminiNano 
} from '../services/geminiService';

export default function SettingsModal({ 
  isOpen, 
  onClose, 
  theme, 
  setTheme, 
  neonUrl, 
  onSaveNeonUrl, 
  isNeonConnected, 
  setIsNeonConnected,
  tasks,
  showToast 
}) {
  const [urlInput, setUrlInput] = useState(neonUrl || '');
  const [geminiKeyInput, setGeminiKeyInput] = useState(getStoredGeminiKey());
  const [isSavingNeon, setIsSavingNeon] = useState(false);
  const [isTestingGemini, setIsTestingGemini] = useState(false);
  const [geminiStatus, setGeminiStatus] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (isOpen) {
      setUrlInput(neonUrl || '');
      setGeminiKeyInput(getStoredGeminiKey());
      detectGeminiNano().then(nano => {
        if (nano.supported && nano.available) {
          setGeminiStatus({ mode: 'Chrome Gemini Nano (On-Device Built-In)' });
        } else if (getStoredGeminiKey()) {
          setGeminiStatus({ mode: 'Gemini 1.5 Flash (Custom Key)' });
        } else {
          setGeminiStatus({ mode: 'Smart Local Assistant (Zero Key)' });
        }
      });
    }
  }, [isOpen, neonUrl]);

  if (!isOpen) return null;

  const handleConnectNeon = async (e) => {
    e.preventDefault();
    if (!urlInput.trim()) {
      onSaveNeonUrl('');
      setIsNeonConnected(false);
      showToast('Cloud sync disconnected. Tasks saved locally.');
      return;
    }

    setIsSavingNeon(true);
    setErrorMsg('');

    try {
      await testNeonConnection(urlInput);
      await initNeonSchema(urlInput);
      await syncAllTasksToNeon(urlInput, tasks);
      onSaveNeonUrl(urlInput.trim());
      setIsNeonConnected(true);
      showToast('Connected to Neon cloud database!');
    } catch (err) {
      setErrorMsg('Could not connect. Please check the database link.');
    } finally {
      setIsSavingNeon(false);
    }
  };

  const handleDisconnectNeon = () => {
    setUrlInput('');
    onSaveNeonUrl('');
    setIsNeonConnected(false);
    showToast('Disconnected from cloud.');
  };

  const handleSaveGeminiKey = async () => {
    setIsTestingGemini(true);
    try {
      const res = await testGeminiConnection(geminiKeyInput.trim());
      saveStoredGeminiKey(geminiKeyInput.trim());
      setGeminiStatus({ mode: res.mode });
      showToast(`Gemini AI: ${res.mode}`);
    } catch (err) {
      showToast('Gemini connection error: ' + err.message);
    } finally {
      setIsTestingGemini(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={e => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Settings</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Preferences, AI & Cloud Sync</p>
          </div>
          <button className="icon-btn" onClick={onClose} style={{ width: '32px', height: '32px' }}>
            <X size={16} />
          </button>
        </div>

        {/* 1. Appearance (Theme Toggle with Persistent Save) */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.6rem 0', borderBottom: '1px solid var(--border)' }}>
          <div>
            <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>Appearance</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              Currently in {theme === 'dark' ? 'Dark Mode' : 'Light Mode'} (saved automatically)
            </div>
          </div>
          <button 
            className="btn-outline" 
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '0.4rem 0.8rem' }}
          >
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>
        </div>

        {/* 2. Real Gemini LLM Connection */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', padding: '0.6rem 0', borderBottom: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem', fontWeight: 600 }}>
              <Sparkles size={16} />
              <span>Gemini LLM Connectivity</span>
            </div>
            {geminiStatus && (
              <span style={{ 
                fontSize: '0.72rem', 
                background: 'var(--bg-elevated)', 
                border: '1px solid var(--border)', 
                padding: '2px 8px', 
                borderRadius: 'var(--radius-full)',
                color: 'var(--text)'
              }}>
                {geminiStatus.mode}
              </span>
            )}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
            For real direct Gemini 1.5 Flash connectivity, paste your free Google AI Studio key below (100% free with no credit card).
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <input 
              className="modal-input"
              type="password"
              placeholder="Paste free Gemini API key (AIzaSy...)"
              value={geminiKeyInput}
              onChange={e => setGeminiKeyInput(e.target.value)}
              style={{ flex: 1 }}
            />
            <button 
              type="button" 
              className="btn-solid" 
              onClick={handleSaveGeminiKey}
              disabled={isTestingGemini}
              style={{ padding: '0.65rem 0.85rem', whiteSpace: 'nowrap' }}
            >
              {isTestingGemini ? <Loader2 size={14} className="animate-spin" /> : 'Connect'}
            </button>
          </div>

          <a 
            href="https://aistudio.google.com/app/apikey" 
            target="_blank" 
            rel="noreferrer"
            style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '4px', textDecoration: 'none' }}
          >
            <span>Get free Gemini API key at aistudio.google.com</span>
            <ExternalLink size={11} />
          </a>
        </div>

        {/* 3. Cloud Sync (Neon Postgres) */}
        <form onSubmit={handleConnectNeon} style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem', fontWeight: 600 }}>
              <Cloud size={16} />
              <span>Neon Postgres Cloud Sync</span>
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>
              Paste your Neon database link to sync tasks across your devices.
            </div>
          </div>

          <input 
            className="modal-input"
            type="password"
            placeholder="postgresql://user:pass@ep-xyz.neon.tech/neondb"
            value={urlInput}
            onChange={e => setUrlInput(e.target.value)}
          />

          {errorMsg && (
            <div style={{ fontSize: '0.78rem', color: '#f43f5e' }}>{errorMsg}</div>
          )}

          {isNeonConnected && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              <Check size={14} color="var(--text)" />
              <span>Cloud sync active</span>
            </div>
          )}

          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.2rem' }}>
            <button 
              type="submit" 
              className="btn-solid" 
              disabled={isSavingNeon}
              style={{ flex: 1 }}
            >
              {isSavingNeon ? 'Connecting...' : (isNeonConnected ? 'Update Link' : 'Connect & Sync')}
            </button>
            {isNeonConnected && (
              <button 
                type="button" 
                className="btn-outline" 
                onClick={handleDisconnectNeon}
                style={{ color: '#f43f5e' }}
              >
                Disconnect
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
