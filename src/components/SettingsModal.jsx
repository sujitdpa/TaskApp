import React, { useState, useEffect } from 'react';
import { X, Moon, Sun, Cloud, Check, Loader2, Sparkles, User, LogIn, LogOut } from 'lucide-react';
import { signInWithGoogle, signOutUser } from '../services/authService';
import { testGeminiConnection } from '../services/geminiService';

export default function SettingsModal({ 
  isOpen, 
  onClose, 
  theme, 
  setTheme, 
  user,
  onAuthChange,
  showToast 
}) {
  const [isTestingAI, setIsTestingAI] = useState(false);
  const [aiTestResult, setAiTestResult] = useState(null);

  useEffect(() => {
    if (isOpen) {
      testGeminiConnection().then(res => {
        setAiTestResult(res);
      });
    }
  }, [isOpen]);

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

  const handleGoogleAction = () => {
    if (user) {
      signOutUser(() => {
        onAuthChange(null);
        showToast('Signed out');
      });
    } else {
      signInWithGoogle((u) => {
        onAuthChange(u);
        showToast(`Signed in as ${u.name}`);
      });
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={e => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700 }}>Settings</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Preferences & Accounts</p>
          </div>
          <button className="icon-btn" onClick={onClose} style={{ width: '32px', height: '32px' }}>
            <X size={16} />
          </button>
        </div>

        {/* 1. Google Account */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 0', borderBottom: '1px solid var(--border)' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem', fontWeight: 600 }}>
              <User size={16} />
              <span>Google Account</span>
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              {user ? user.email : 'Sign in to sync your tasks across devices'}
            </div>
          </div>
          <button 
            className="btn-outline" 
            onClick={handleGoogleAction}
            style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '0.4rem 0.8rem' }}
          >
            {user ? <LogOut size={14} /> : <LogIn size={14} />}
            <span>{user ? 'Sign Out' : 'Sign in'}</span>
          </button>
        </div>

        {/* 2. Neon Cloud Database (Automated Internally) */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 0', borderBottom: '1px solid var(--border)' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem', fontWeight: 600 }}>
              <Cloud size={16} />
              <span>Neon Postgres Cloud Sync</span>
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              Configured internally • Tasks sync automatically
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.78rem', color: '#10b981', fontWeight: 600 }}>
            <Check size={14} />
            <span>Active</span>
          </div>
        </div>

        {/* 3. Appearance (Theme Toggle with Persistent Save) */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 0', borderBottom: '1px solid var(--border)' }}>
          <div>
            <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>Appearance</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              Currently in {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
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

        {/* 4. Free Gemini AI */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', padding: '0.75rem 0' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem', fontWeight: 600 }}>
              <Sparkles size={16} />
              <span>Gemini AI Engine</span>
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
            Connected directly to free Gemini LLM for voice notes and automatic task breakdowns.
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
        </div>
      </div>
    </div>
  );
}
