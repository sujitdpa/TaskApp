import React, { useState, useRef, useEffect } from 'react';
import { 
  X, 
  Sparkles, 
  Send, 
  Bot, 
  User, 
  Loader2, 
  Zap, 
  Target, 
  FileText, 
  Database 
} from 'lucide-react';
import { askTaskCopilot } from '../services/geminiService';

export default function AICopilotDrawer({ 
  isOpen, 
  onClose, 
  tasks, 
  onOpenNeonModal,
  onOpenNewTaskModal
}) {
  const [messages, setMessages] = useState([
    {
      role: 'ai',
      text: "👋 Hi! I'm your Gemini AI Productivity Copilot with direct free connectivity (no API keys required). I can analyze your tasks, suggest what to focus on next, or break down any workflow. How can I help you today?"
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSend = async (textToSend) => {
    const query = textToSend || inputValue;
    if (!query.trim()) return;

    const userMsg = { role: 'user', text: query.trim() };
    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInputValue('');
    setIsTyping(true);

    try {
      const response = await askTaskCopilot(query, tasks);
      setMessages(prev => [...prev, { role: 'ai', text: response }]);
    } catch (e) {
      setMessages(prev => [...prev, { role: 'ai', text: "Sorry, I ran into an error processing that: " + e.message }]);
    } finally {
      setIsTyping(false);
    }
  };

  const quickPrompts = [
    { label: '🎯 What to focus on next?', query: 'What should I work on next?' },
    { label: '📊 Daily standup summary', query: 'Summarize my task workload and status' },
    { label: '🐘 How to connect Neon DB?', query: 'How do I connect my Neon database?' },
    { label: '✨ Explain free Gemini connectivity', query: 'Explain how free Gemini LLM works without an API key' }
  ];

  return (
    <div className={`copilot-drawer ${isOpen ? 'open' : ''}`}>
      {/* Drawer Header */}
      <div className="modal-header" style={{ padding: '1rem 1.25rem' }}>
        <div className="modal-title-group">
          <div style={{
            width: '32px',
            height: '32px',
            borderRadius: 'var(--radius-md)',
            background: 'var(--gemini-gradient)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#ffffff'
          }}>
            <Sparkles size={16} />
          </div>
          <div>
            <h4 style={{ fontSize: '0.95rem' }}>Gemini AI Copilot</h4>
            <span style={{ fontSize: '0.72rem', color: '#a855f7' }}>Free Direct Intelligence</span>
          </div>
        </div>
        <button id="btn-close-copilot-drawer" className="icon-action-btn" onClick={onClose}>
          <X size={18} />
        </button>
      </div>

      {/* Quick Prompts Chips */}
      <div style={{ 
        padding: '0.75rem 1rem', 
        borderBottom: '1px solid var(--border-subtle)',
        display: 'flex',
        gap: '0.4rem',
        overflowX: 'auto',
        scrollbarWidth: 'none'
      }}>
        {quickPrompts.map((p, idx) => (
          <button
            key={idx}
            className="filter-chip"
            onClick={() => handleSend(p.query)}
            disabled={isTyping}
            style={{ fontSize: '0.73rem', whiteSpace: 'nowrap' }}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Messages Scroll Area */}
      <div className="copilot-messages">
        {messages.map((m, idx) => (
          <div 
            key={idx} 
            className={`chat-bubble ${m.role}`}
            style={{ display: 'flex', gap: '0.6rem', alignItems: 'flex-start' }}
          >
            {m.role === 'ai' ? (
              <div style={{ marginTop: '2px', color: '#c084fc' }}><Bot size={16} /></div>
            ) : (
              <div style={{ marginTop: '2px', color: '#ffffff' }}><User size={16} /></div>
            )}
            <div style={{ flex: 1, whiteSpace: 'pre-line', fontSize: '0.86rem' }}>
              {m.text}
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="chat-bubble ai" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Loader2 size={16} className="animate-spin" color="#c084fc" />
            <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Gemini is synthesizing thoughts...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div style={{ 
        padding: '1rem', 
        borderTop: '1px solid var(--border-subtle)',
        background: 'rgba(9, 13, 22, 0.95)' 
      }}>
        <form 
          onSubmit={e => { e.preventDefault(); handleSend(); }}
          style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}
        >
          <input 
            id="copilot-user-input"
            className="form-input"
            type="text"
            placeholder="Ask anything about your tasks or planning..."
            value={inputValue}
            onChange={e => setInputValue(e.target.value)}
            disabled={isTyping}
            style={{ flex: 1, fontSize: '0.85rem' }}
          />
          <button 
            id="btn-copilot-send"
            type="submit" 
            className="btn-primary"
            disabled={!inputValue.trim() || isTyping}
            style={{ padding: '0.65rem 0.85rem' }}
          >
            <Send size={15} />
          </button>
        </form>
      </div>
    </div>
  );
}
