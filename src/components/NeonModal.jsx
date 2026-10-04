import React, { useState } from 'react';
import { 
  X, 
  Database, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  RefreshCw, 
  ExternalLink, 
  Copy, 
  Check, 
  Zap, 
  Trash2,
  Eye,
  EyeOff
} from 'lucide-react';
import { 
  testNeonConnection, 
  initNeonSchema, 
  DDL_SCHEMA_SQL 
} from '../services/neonService';

export default function NeonModal({ 
  isOpen, 
  onClose, 
  neonUrl, 
  onSaveNeonUrl, 
  onSyncLocalToNeon, 
  onFetchFromNeon,
  isNeonConnected,
  setIsNeonConnected,
  showToast 
}) {
  const [urlInput, setUrlInput] = useState(neonUrl || '');
  const [showPassword, setShowPassword] = useState(false);
  const [testing, setTesting] = useState(false);
  const [initializing, setInitializing] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [copiedSchema, setCopiedSchema] = useState(false);
  const [connectionInfo, setConnectionInfo] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  if (!isOpen) return null;

  const handleTestConnection = async () => {
    if (!urlInput.trim()) {
      setErrorMessage('Please enter a valid Neon Postgres connection string.');
      return;
    }
    setTesting(true);
    setErrorMessage('');
    try {
      const res = await testNeonConnection(urlInput);
      setConnectionInfo(res);
      setIsNeonConnected(true);
      onSaveNeonUrl(urlInput.trim());
      showToast('Successfully connected to Neon Postgres!', 'neon');
    } catch (err) {
      setErrorMessage(err.message || 'Connection failed.');
      setIsNeonConnected(false);
    } finally {
      setTesting(false);
    }
  };

  const handleInitSchema = async () => {
    if (!urlInput.trim()) return;
    setInitializing(true);
    setErrorMessage('');
    try {
      await initNeonSchema(urlInput);
      showToast('Schema created: "tasks" table is ready!', 'success');
    } catch (err) {
      setErrorMessage(`Failed to create schema: ${err.message}`);
    } finally {
      setInitializing(false);
    }
  };

  const handleSyncLocal = async () => {
    setSyncing(true);
    try {
      await onSyncLocalToNeon(urlInput);
      showToast('All local tasks migrated to Neon Postgres!', 'neon');
    } catch (err) {
      setErrorMessage(`Sync failed: ${err.message}`);
    } finally {
      setSyncing(false);
    }
  };

  const handleDisconnect = () => {
    onSaveNeonUrl('');
    setUrlInput('');
    setIsNeonConnected(false);
    setConnectionInfo(null);
    showToast('Disconnected from Neon. Using local offline storage.', 'info');
  };

  const handleCopySchema = () => {
    navigator.clipboard.writeText(DDL_SCHEMA_SQL);
    setCopiedSchema(true);
    setTimeout(() => setCopiedSchema(false), 2000);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" style={{ maxWidth: '680px' }} onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-group">
            <div className="neon-logo-badge">
              <Database size={22} />
            </div>
            <div>
              <h3>Neon Serverless Postgres</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                Direct serverless HTTP query engine & cloud persistence
              </p>
            </div>
          </div>
          <button id="btn-close-neon-modal" className="icon-action-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {/* Neon Hero Card */}
          <div className="neon-hero-banner">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                <Zap size={16} color="var(--neon-brand)" />
                <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                  Serverless PostgreSQL Connectivity
                </span>
                <span style={{ 
                  fontSize: '0.7rem', 
                  padding: '0.1rem 0.45rem', 
                  borderRadius: 'var(--radius-full)', 
                  background: isNeonConnected ? 'var(--neon-brand)' : 'rgba(255,255,255,0.1)', 
                  color: isNeonConnected ? '#090d16' : 'var(--text-muted)',
                  fontWeight: 700
                }}>
                  {isNeonConnected ? 'LIVE CONNECTED' : 'OFFLINE / LOCAL CACHE'}
                </span>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                Connect your Neon database using the official <code style={{ color: 'var(--neon-brand)' }}>@neondatabase/serverless</code> HTTP driver. Real-time syncing, zero cold starts, and instant scale.
              </p>
            </div>
          </div>

          {/* Connection String Input */}
          <div className="form-group">
            <div className="form-label">
              <span>Neon Postgres Connection String</span>
              <a 
                href="https://console.neon.tech" 
                target="_blank" 
                rel="noreferrer"
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '3px', 
                  fontSize: '0.78rem', 
                  color: 'var(--neon-brand)',
                  textDecoration: 'none'
                }}
              >
                <span>Get free database at neon.tech</span>
                <ExternalLink size={12} />
              </a>
            </div>
            
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <input 
                id="neon-connection-string-input"
                className="form-input"
                type={showPassword ? 'text' : 'password'}
                placeholder="postgresql://neondb_owner:npg_xyz...@ep-cool-fog-123.us-east-2.aws.neon.tech/neondb?sslmode=require"
                value={urlInput}
                onChange={e => setUrlInput(e.target.value)}
                style={{ width: '100%', paddingRight: '2.5rem', fontFamily: 'var(--font-mono)', fontSize: '0.82rem' }}
              />
              <button 
                type="button"
                className="icon-action-btn"
                onClick={() => setShowPassword(!showPassword)}
                style={{ position: 'absolute', right: '0.5rem' }}
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
              Tip: Use the <strong>Pooled</strong> or <strong>Direct</strong> connection string from your Neon Dashboard.
            </span>
          </div>

          {/* Error Message */}
          {errorMessage && (
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.5rem', 
              padding: '0.65rem 0.85rem', 
              background: 'rgba(244, 63, 94, 0.12)', 
              borderRadius: 'var(--radius-md)',
              border: '1px solid rgba(244, 63, 94, 0.3)',
              color: '#fda4af',
              fontSize: '0.82rem'
            }}>
              <AlertCircle size={16} flexShrink={0} />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Success Banner */}
          {connectionInfo && (
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.5rem', 
              padding: '0.65rem 0.85rem', 
              background: 'rgba(0, 229, 153, 0.1)', 
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--neon-border)',
              color: 'var(--neon-brand)',
              fontSize: '0.82rem'
            }}>
              <CheckCircle2 size={16} flexShrink={0} />
              <span>
                Connected! Server: {connectionInfo.version?.split(' ')[0] || 'PostgreSQL'} • {new Date(connectionInfo.serverTime).toLocaleTimeString()}
              </span>
            </div>
          )}

          {/* Action Buttons */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
            <button 
              id="btn-test-neon-connection"
              className="btn-secondary"
              onClick={handleTestConnection}
              disabled={testing || !urlInput.trim()}
              style={{ justifyContent: 'center' }}
            >
              {testing ? <Loader2 size={14} className="animate-spin" /> : <Zap size={14} color="var(--neon-brand)" />}
              <span>{testing ? 'Testing...' : 'Test Connection'}</span>
            </button>

            <button 
              id="btn-init-neon-schema"
              className="btn-secondary"
              onClick={handleInitSchema}
              disabled={initializing || !urlInput.trim()}
              style={{ justifyContent: 'center' }}
            >
              {initializing ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
              <span>{initializing ? 'Migrating...' : 'Init Schema'}</span>
            </button>

            <button 
              id="btn-sync-local-to-neon"
              className="btn-secondary"
              onClick={handleSyncLocal}
              disabled={syncing || !urlInput.trim()}
              style={{ justifyContent: 'center' }}
            >
              {syncing ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
              <span>{syncing ? 'Syncing...' : 'Sync Local Tasks'}</span>
            </button>
          </div>

          {/* Schema Viewer Section */}
          <div className="form-group">
            <div className="form-label">
              <span>PostgreSQL DDL Schema (Auto-applied)</span>
              <button 
                type="button" 
                className="ai-card-btn" 
                onClick={handleCopySchema}
                style={{ padding: '0.2rem 0.6rem' }}
              >
                {copiedSchema ? <Check size={12} color="var(--status-completed)" /> : <Copy size={12} />}
                <span>{copiedSchema ? 'Copied SQL' : 'Copy DDL'}</span>
              </button>
            </div>
            <pre className="code-box">
              {DDL_SCHEMA_SQL}
            </pre>
          </div>
        </div>

        <div className="modal-footer">
          {isNeonConnected && (
            <button 
              id="btn-disconnect-neon"
              type="button" 
              className="btn-secondary"
              onClick={handleDisconnect}
              style={{ marginRight: 'auto', color: 'var(--priority-urgent)' }}
            >
              <Trash2 size={14} />
              <span>Disconnect</span>
            </button>
          )}

          <button 
            id="btn-close-neon-modal-footer"
            type="button" 
            className="btn-primary" 
            onClick={onClose}
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
