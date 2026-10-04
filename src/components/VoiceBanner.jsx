import React from 'react';
import { Mic, Check, X } from 'lucide-react';

export default function VoiceBanner({ 
  isListening, 
  transcript, 
  onStop, 
  onCancel 
}) {
  if (!isListening && !transcript) return null;

  return (
    <div className="voice-banner">
      <div className="voice-pulse" />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>
          {isListening ? 'Listening to your voice note...' : 'Voice Note Recorded'}
        </div>
        <div style={{ 
          fontSize: '0.95rem', 
          fontWeight: 500, 
          color: 'var(--text)', 
          marginTop: '2px',
          wordBreak: 'break-word'
        }}>
          {transcript || 'Say your task (e.g. "Buy groceries tomorrow")...'}
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.4rem' }}>
        <button 
          className="icon-btn" 
          onClick={onCancel}
          title="Cancel voice recording"
          style={{ width: '32px', height: '32px' }}
        >
          <X size={14} />
        </button>
        <button 
          className="icon-btn" 
          onClick={onStop}
          title="Done speaking"
          style={{ width: '32px', height: '32px', background: 'var(--accent)', color: 'var(--accent-inverse)' }}
        >
          <Check size={14} strokeWidth={2.5} />
        </button>
      </div>
    </div>
  );
}
