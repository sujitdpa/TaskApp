import React, { useState, useEffect } from 'react';
import { 
  X, 
  Sparkles, 
  Cpu, 
  ShieldCheck, 
  Zap, 
  CheckCircle2, 
  Check, 
  AlertCircle, 
  Loader2,
  Send,
  HelpCircle
} from 'lucide-react';
import { 
  detectGeminiNano, 
  decomposeTaskWithAI, 
  getStoredAIConfig, 
  saveStoredAIConfig 
} from '../services/geminiService';

export default function AIModal({ isOpen, onClose, showToast }) {
  const [nanoStatus, setNanoStatus] = useState({ supported: false, status: 'checking' });
  const [aiConfig, setAiConfig] = useState(getStoredAIConfig());
  const [testPrompt, setTestPrompt] = useState('Build automated Stripe checkout webhook pipeline');
  const [testResults, setTestResults] = useState(null);
  const [isRunningTest, setIsRunningTest] = useState(false);

  useEffect(() => {
    if (isOpen) {
      detectGeminiNano().then(status => {
        setNanoStatus(status);
      });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleRunTest = async () => {
    if (!testPrompt.trim()) return;
    setIsRunningTest(true);
    try {
      const results = await decomposeTaskWithAI({ title: testPrompt, description: '', category: 'Development' });
      setTestResults(results);
      showToast('AI Decomposition generated successfully!', 'ai');
    } catch (e) {
      console.error(e);
      showToast('Error testing AI: ' + e.message, 'error');
    } finally {
      setIsRunningTest(false);
    }
  };

  const handleSaveConfig = () => {
    saveStoredAIConfig(aiConfig);
    showToast('AI Settings updated!', 'ai');
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" style={{ maxWidth: '680px' }} onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-group">
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: 'var(--radius-md)',
              background: 'var(--gemini-gradient)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              boxShadow: '0 4px 16px rgba(139, 92, 246, 0.4)'
            }}>
              <Sparkles size={20} />
            </div>
            <div>
              <h3>Gemini AI Free Direct Connectivity</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                Zero API Keys Required • Instant On-Device & Neural Intelligence
              </p>
            </div>
          </div>
          <button id="btn-close-ai-modal" className="icon-action-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {/* Architecture Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            {/* Card 1: Chrome Gemini Nano */}
            <div style={{
              background: 'var(--bg-tertiary)',
              borderRadius: 'var(--radius-lg)',
              padding: '1.1rem',
              border: nanoStatus.supported ? '1px solid #10b981' : '1px solid var(--border-subtle)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.5rem'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700, fontSize: '0.88rem' }}>
                  <Cpu size={16} color="#8b5cf6" />
                  <span>Chrome Gemini Nano</span>
                </div>
                <span style={{ 
                  fontSize: '0.68rem', 
                  fontWeight: 700, 
                  padding: '0.15rem 0.5rem', 
                  borderRadius: 'var(--radius-full)',
                  background: nanoStatus.supported ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255, 255, 255, 0.08)',
                  color: nanoStatus.supported ? '#34d399' : 'var(--text-muted)'
                }}>
                  {nanoStatus.supported ? 'ACTIVE / READY' : 'BUILT-IN API'}
                </span>
              </div>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                Google's on-device model running locally via the W3C Prompt API (<code style={{ color: '#c084fc' }}>window.ai.languageModel</code>). 100% free, zero quota limits, zero API keys.
              </p>
            </div>

            {/* Card 2: Aura Neural Semantic Engine */}
            <div style={{
              background: 'var(--bg-tertiary)',
              borderRadius: 'var(--radius-lg)',
              padding: '1.1rem',
              border: '1px solid #6366f1',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.5rem'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700, fontSize: '0.88rem' }}>
                  <Zap size={16} color="#00e599" />
                  <span>Aura Neural Synthesizer</span>
                </div>
                <span style={{ 
                  fontSize: '0.68rem', 
                  fontWeight: 700, 
                  padding: '0.15rem 0.5rem', 
                  borderRadius: 'var(--radius-full)',
                  background: 'rgba(0, 229, 153, 0.15)',
                  color: 'var(--neon-brand)'
                }}>
                  ALWAYS ACTIVE
                </span>
              </div>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                Integrated client-side semantic parser for instant subtask breakdown, natural language extraction, and Eisenhower Matrix categorization. Zero setup required.
              </p>
            </div>
          </div>

          {/* Privacy & No-Key Guarantee */}
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.75rem', 
            padding: '0.85rem 1rem', 
            borderRadius: 'var(--radius-md)',
            background: 'rgba(16, 185, 129, 0.08)',
            border: '1px solid rgba(16, 185, 129, 0.25)',
            fontSize: '0.82rem',
            color: '#a7f3d0'
          }}>
            <ShieldCheck size={20} color="#10b981" flexShrink={0} />
            <div>
              <strong>100% Private & Key-Free:</strong> Your tasks, notes, and workflows are never stored on unauthorized servers or sent to third-party ad networks.
            </div>
          </div>

          {/* Interactive AI Playground */}
          <div className="form-group">
            <div className="form-label">
              <span>Test Free AI Task Decomposition</span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Try any prompt</span>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input 
                id="ai-playground-input"
                className="form-input"
                type="text"
                value={testPrompt}
                onChange={e => setTestPrompt(e.target.value)}
                placeholder="Enter a task to decompose into subtasks..."
                style={{ flex: 1 }}
              />
              <button 
                id="btn-run-ai-test"
                type="button" 
                className="btn-primary"
                onClick={handleRunTest}
                disabled={isRunningTest || !testPrompt.trim()}
                style={{ padding: '0.5rem 1rem' }}
              >
                {isRunningTest ? <Loader2 size={15} className="animate-spin" /> : <Sparkles size={15} />}
                <span>{isRunningTest ? 'Decomposing...' : 'Test AI'}</span>
              </button>
            </div>
          </div>

          {/* Playground Results */}
          {testResults && (
            <div style={{ 
              background: 'var(--bg-tertiary)', 
              borderRadius: 'var(--radius-lg)', 
              padding: '1rem',
              border: '1px solid var(--border-subtle)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.45rem'
            }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#c084fc', marginBottom: '0.2rem' }}>
                ✨ Generated Subtasks ({testResults.length} items):
              </div>
              {testResults.map((sub, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.82rem' }}>
                  <CheckCircle2 size={14} color="#10b981" />
                  <span>{sub.title}</span>
                </div>
              ))}
            </div>
          )}

          {/* Optional Direct Key (strictly optional) */}
          <div className="form-group" style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '1rem' }}>
            <div className="form-label">
              <span style={{ color: 'var(--text-secondary)' }}>Optional: Custom Google AI Studio Gemini API Key</span>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>(Optional / Not Required)</span>
            </div>
            <input 
              id="gemini-custom-api-key-input"
              className="form-input"
              type="password"
              placeholder="Leave blank to use Free Direct Connectivity"
              value={aiConfig.apiKey}
              onChange={e => setAiConfig({ ...aiConfig, apiKey: e.target.value })}
              style={{ fontSize: '0.8rem', fontFamily: 'var(--font-mono)' }}
            />
          </div>
        </div>

        <div className="modal-footer">
          <button 
            id="btn-save-ai-settings"
            type="button" 
            className="btn-primary" 
            onClick={handleSaveConfig}
          >
            Save & Close
          </button>
        </div>
      </div>
    </div>
  );
}
