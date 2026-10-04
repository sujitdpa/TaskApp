import React, { useState, useEffect } from 'react';
import { X, Moon, Sun, Cloud, Check, Loader2, Sparkles, Zap, ChevronDown, ChevronUp } from 'lucide-react';
import { testNeonConnection, initNeonSchema, syncAllTasksToNeon } from '../services/neonService';
import { 
  getStoredGeminiKey, 
  saveStoredGeminiKey, 
  testGeminiConnection 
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
  const [isSavingNeon, setIsSavingNeon] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Free AI state
  const [isTestingAI, setIsTestingAI] = useState(false);
  const [aiTestResult, setAiTestResult] = useState(null);

  // Optional custom key toggle
  const [showCustomKey, setShowCustomKey] = useState(false);
  const [customKeyInput, setCustomKeyInput] = useState(getStoredGeminiKey());

  useEffect(() => {
    if (isOpen) {
      setUrlInput(neonUrl || '');
      setCustomKeyInput(getStoredGeminiKey());
      // Test AI connection automatically when opening
      testGeminiConnection().then(res => {
        setAiTestResult(res);
      });
    }
  }, [isOpen, neonUrl]);

  if (!isOpen) return null;

  const handleTestAI = async () => {
    setIsTestingAI(true);
    try {
      const res = await testGeminiConnection();
      setAiTestResult(res);
      showToast('AI Connection: Active & Ready!');
    } catch (e) {
      showToast('AI test failed: ' + e.message);
    } finally {
      setIsTestingAI(false);
    }
  };

  const handleSaveCustomKey = () => {
    saveStoredGeminiKey(customKeyInput.trim());
    showToast(customKeyInput.trim() ? 'Custom API key saved' : 'Using free automatic AI');
  };

  const handleConnectNeon = async (e) => {
    e.preventDefault();
    if (!urlInput.trim()) {
      onSaveNeonUrl('');
      setIsNeonConnected(false);
      showToast('Cloud sync turned off. Tasks saved locally.');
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
              {theme === 'dark' ? 'Dark Mode' : 'Light Mode'} (saved automatically)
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

        {/* 2. Free Gemini AI (No API Key Required) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', padding: '0.6rem 0', borderBottom: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem', fontWeight: 600 }}>
              <Sparkles size={16} />
              <span>Free Gemini AI Connection</span>
            </div>
            <span style={{ 
              fontSize: '0.72rem', 
              background: 'var(--bg-elevated)', 
              border: '1px solid var(--border)', 
              padding: '2px 8px', 
              borderRadius: 'var(--radius-full)',
              color: 'var(--text)'
            }}>
              Zero API Key Required
            </span>
          </div>

          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
            Connected directly to free Gemini LLM for voice note cleanup and automatic step breakdowns. No signups, API keys, or subscriptions needed.
          </div>

          {aiTestResult && (
            <div style={{ 
              background: 'var(--bg-input)', 
              padding: '0.5rem 0.75rem', 
              borderRadius: 'var(--radius-sm)', 
              border: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: '0.78rem'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981' }} />
                <span style={{ fontWeight: 500 }}>{aiTestResult.mode}</span>
              </div>
              <button 
                type="button"
                className="btn-outline"
                onClick={handleTestAI}
                disabled={isTestingAI}
                style={{ padding: '0.2rem 0.6rem', fontSize: '0.72rem' }}
              >
                {isTestingAI ? <Loader2 size={12} className="animate-spin" /> : 'Test AI'}
              </button>
            </div>
          )}

          {/* Optional custom key drawer toggle */}
          <div>
            <button 
              type="button"
              onClick={() => setShowCustomKey(!showCustomKey)}
              style={{ 
                background: 'transparent', 
                border: 'none', 
                fontSize: '0.74rem', 
                color: 'var(--text-faint)', 
                display: 'inline-flex', 
                alignItems: 'center', 
                gap: '3px',
                cursor: 'pointer',
                marginTop: '2px'
              }}
            >
              <span>Optional: Custom API Key</span>
              {showCustomKey ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
            </button>

            {showCustomKey && (
              <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.4rem' }}>
                <input 
                  className="modal-input"
                  type="password"
                  placeholder="Paste custom key or leave blank for free AI"
                  value={customKeyInput}
                  onChange={e => setCustomKeyInput(e.target.value)}
                  style={{ fontSize: '0.78rem' }}
                />
                <button 
                  type="button" 
                  className="btn-outline"
                  onClick={handleSaveCustomKey}
                  style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem' }}
                >
                  Save
                </button>
              </div>
            )}
          </div>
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
