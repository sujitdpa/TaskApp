import React, { useState, useEffect, useRef } from 'react';
import { 
  Mic, 
  MicOff, 
  X, 
  Sparkles, 
  UserCheck, 
  CheckSquare, 
  ArrowRight, 
  RotateCcw,
  Loader2,
  Calendar,
  Layers,
  ChevronDown
} from 'lucide-react';
import { createSpeechRecognizer, isSpeechRecognitionSupported } from '../services/voiceService.js';
import { canonicalizeInstruction } from '../services/geminiService.js';
import { ECOSYSTEM_DELEGATES } from '../services/delegates.js';

export default function VoiceCanonicalDrawer({
  isOpen,
  onClose,
  onSaveCanonicalTask,
  showToast
}) {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isCanonicalizing, setIsCanonicalizing] = useState(false);
  const [canonicalTask, setCanonicalTask] = useState(null);

  const recognizerRef = useRef(null);

  // Initialize and start listening when opened
  useEffect(() => {
    if (isOpen) {
      setTranscript('');
      setCanonicalTask(null);
      startVoiceListening();
    } else {
      stopVoiceListening();
    }
    return () => stopVoiceListening();
  }, [isOpen]);

  const startVoiceListening = () => {
    if (!isSpeechRecognitionSupported()) {
      if (showToast) showToast('Speech recognition not supported in this browser. Please type below.');
      return;
    }

    const recognizer = createSpeechRecognizer({
      onStart: () => setIsRecording(true),
      onResult: (text) => setTranscript(text),
      onEnd: () => setIsRecording(false),
      onError: (err) => {
        console.warn('Speech error:', err);
        setIsRecording(false);
      }
    });

    if (recognizer) {
      recognizerRef.current = recognizer;
      try {
        recognizer.start();
        setIsRecording(true);
      } catch (e) {
        setIsRecording(false);
      }
    }
  };

  const stopVoiceListening = () => {
    if (recognizerRef.current) {
      recognizerRef.current.stop();
      recognizerRef.current = null;
    }
    setIsRecording(false);
  };

  // Convert raw spoken text to Canonical Task with Gemini
  const handleProcessInstruction = async () => {
    stopVoiceListening();
    const textToProcess = transcript.trim();
    if (!textToProcess) return;

    setIsCanonicalizing(true);
    try {
      const result = await canonicalizeInstruction(textToProcess);
      setCanonicalTask(result);
    } catch (err) {
      console.error('Error canonicalizing instruction:', err);
      if (showToast) showToast('Failed to process with AI. You can edit manually.');
    } finally {
      setIsCanonicalizing(false);
    }
  };

  const handleConfirmSave = () => {
    if (!canonicalTask) return;
    if (onSaveCanonicalTask) {
      onSaveCanonicalTask(canonicalTask);
    }
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <div className="drawer-panel" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="drawer-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: 28, height: 28, borderRadius: '50%', background: isRecording ? 'rgba(239, 68, 68, 0.2)' : 'rgba(255, 255, 255, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Mic size={16} color={isRecording ? '#ef4444' : 'currentColor'} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '0.98rem', fontWeight: 600 }}>Voice Instruction Ingestion</h3>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Speaks directly into Gemini canonical task converter</div>
            </div>
          </div>
          <button className="icon-btn" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        {/* Content */}
        <div className="drawer-body">
          {/* Waveform & Listening State */}
          <div className="voice-wave-container">
            <div className={`voice-pulse-ring ${isRecording ? 'active' : ''}`} />
            <button 
              className={`voice-huge-btn ${isRecording ? 'recording' : ''}`}
              onClick={isRecording ? stopVoiceListening : startVoiceListening}
              title={isRecording ? 'Tap to pause' : 'Tap to speak'}
            >
              {isRecording ? <MicOff size={28} /> : <Mic size={28} />}
            </button>
            <div style={{ fontSize: '0.8rem', color: isRecording ? '#ef4444' : 'var(--text-muted)', fontWeight: 600, marginTop: '0.6rem' }}>
              {isRecording ? 'Listening to voice instruction...' : 'Tap mic to resume speaking'}
            </div>
          </div>

          {/* Transcript input */}
          <div style={{ marginTop: '1rem' }}>
            <label style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 500, display: 'block', marginBottom: '4px' }}>
              Voice Transcript:
            </label>
            <textarea 
              className="modal-textarea"
              rows={3}
              placeholder="e.g. Assign Marcus to launch the crowdfunding campaign for the Green Energy Microgrid by next Friday..."
              value={transcript}
              onChange={e => setTranscript(e.target.value)}
            />
          </div>

          {/* Process with AI Button */}
          {!canonicalTask && (
            <button 
              className="btn-primary" 
              style={{ width: '100%', marginTop: '0.8rem' }}
              disabled={!transcript.trim() || isCanonicalizing}
              onClick={handleProcessInstruction}
            >
              {isCanonicalizing ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  <span>Gemini is Canonicalizing...</span>
                </>
              ) : (
                <>
                  <Sparkles size={15} />
                  <span>Canonicalize Task & Assign Delegate</span>
                </>
              )}
            </button>
          )}

          {/* Canonical Task Preview */}
          {canonicalTask && (
            <div className="canonical-preview-box">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.6rem' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.74rem', color: '#10b981', fontWeight: 700 }}>
                  <Sparkles size={12} />
                  <span>Gemini Canonical Task Generated</span>
                </span>
                <button 
                  className="icon-btn" 
                  style={{ width: 22, height: 22 }}
                  onClick={() => setCanonicalTask(null)}
                  title="Re-run AI"
                >
                  <RotateCcw size={12} />
                </button>
              </div>

              {/* Title */}
              <input 
                className="modal-input"
                style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.5rem' }}
                value={canonicalTask.title}
                onChange={e => setCanonicalTask({ ...canonicalTask, title: e.target.value })}
              />

              {/* Objective Note */}
              <textarea 
                className="modal-textarea"
                rows={2}
                style={{ fontSize: '0.78rem', marginBottom: '0.6rem' }}
                value={canonicalTask.note}
                onChange={e => setCanonicalTask({ ...canonicalTask, note: e.target.value })}
              />

              {/* Delegate Selector & Priority */}
              <div style={{ display: 'flex', gap: '8px', marginBottom: '0.6rem' }}>
                <div style={{ flex: 1.5 }}>
                  <label style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Assigned Delegate</label>
                  <select 
                    className="modal-input"
                    style={{ fontSize: '0.8rem', padding: '0.4rem' }}
                    value={canonicalTask.delegate?.name}
                    onChange={e => {
                      const found = ECOSYSTEM_DELEGATES.find(d => d.name === e.target.value) || ECOSYSTEM_DELEGATES[0];
                      setCanonicalTask({ ...canonicalTask, delegate: found });
                    }}
                  >
                    {ECOSYSTEM_DELEGATES.map(del => (
                      <option key={del.id} value={del.name}>
                        {del.avatar} {del.name} ({del.role})
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Priority</label>
                  <select 
                    className="modal-input"
                    style={{ fontSize: '0.8rem', padding: '0.4rem' }}
                    value={canonicalTask.priority}
                    onChange={e => setCanonicalTask({ ...canonicalTask, priority: e.target.value })}
                  >
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>
              </div>

              {/* Steps Checklist */}
              {canonicalTask.steps && canonicalTask.steps.length > 0 && (
                <div style={{ marginTop: '0.5rem' }}>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                    Actionable Steps Checklist ({canonicalTask.steps.length}):
                  </div>
                  {canonicalTask.steps.map((st, i) => (
                    <div key={st.id || i} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', padding: '2px 0' }}>
                      <CheckSquare size={13} color="#10b981" />
                      <span>{st.title}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Confirm Save Button */}
              <button 
                className="btn-primary" 
                style={{ width: '100%', marginTop: '1rem' }}
                onClick={handleConfirmSave}
              >
                <span>Save to Neon Postgres</span>
                <ArrowRight size={14} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
