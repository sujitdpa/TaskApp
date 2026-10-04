import React, { useState } from 'react';
import { X, Moon, Sun, Cloud, Check, Loader2, Sparkles, Trash2 } from 'lucide-react';
import { testNeonConnection, initNeonSchema, syncAllTasksToNeon } from '../services/neonService';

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
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleConnect = async (e) => {
    e.preventDefault();
    if (!urlInput.trim()) {
      onSaveNeonUrl('');
      setIsNeonConnected(false);
      showToast('Cloud sync turned off. Tasks saved locally.', 'info');
      return;
    }

    setIsSaving(true);
    setErrorMsg('');

    try {
      await testNeonConnection(urlInput);
      await initNeonSchema(urlInput);
      await syncAllTasksToNeon(urlInput, tasks);
      onSaveNeonUrl(urlInput.trim());
      setIsNeonConnected(true);
      showToast('Connected! Tasks are now synced to the cloud.', 'success');
      onClose();
    } catch (err) {
      setErrorMsg('Could not connect. Please check the database link.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDisconnect = () => {
    setUrlInput('');
    onSaveNeonUrl('');
    setIsNeonConnected(false);
    showToast('Disconnected from cloud. Tasks saved on this device.', 'info');
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={e => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Settings</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Preferences & Cloud Sync</p>
          </div>
          <button className="icon-btn" onClick={onClose} style={{ width: '32px', height: '32px' }}>
            <X size={16} />
          </button>
        </div>

        {/* Appearance Section */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 0', borderBottom: '1px solid var(--border)' }}>
          <div>
            <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>Appearance</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              Currently using {theme === 'dark' ? 'Dark' : 'Light'} theme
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

        {/* Cloud Sync Section */}
        <form onSubmit={handleConnect} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem', fontWeight: 600 }}>
              <Cloud size={16} />
              <span>Sync Across Devices (Neon Database)</span>
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>
              Paste your free Neon database link to automatically save and sync your tasks on all your devices.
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

          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem' }}>
            <button 
              type="submit" 
              className="btn-solid" 
              disabled={isSaving}
              style={{ flex: 1 }}
            >
              {isSaving ? 'Connecting...' : (isNeonConnected ? 'Update Link' : 'Connect & Sync')}
            </button>
            {isNeonConnected && (
              <button 
                type="button" 
                className="btn-outline" 
                onClick={handleDisconnect}
                style={{ color: '#f43f5e' }}
              >
                Disconnect
              </button>
            )}
          </div>
        </form>

        {/* AI Note */}
        <div style={{ background: 'var(--bg-input)', padding: '0.85rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.82rem', fontWeight: 600 }}>
            <Sparkles size={14} />
            <span>Smart Voice & AI Helper</span>
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '3px' }}>
            Voice transcription and smart task breakdown use Google Gemini technology. Completely free with zero setup or API keys required.
          </div>
        </div>
      </div>
    </div>
  );
}
