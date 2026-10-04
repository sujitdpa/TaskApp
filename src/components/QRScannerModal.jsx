import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  Camera, 
  Upload, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight, 
  UserCheck, 
  Copy,
  ScanLine,
  RefreshCw
} from 'lucide-react';
import { scanVideoFrame, decodeQRCodeFromImageFile, parseQRContent } from '../services/qrService.js';
import { canonicalizeInstruction } from '../services/geminiService.js';

export default function QRScannerModal({ 
  isOpen, 
  onClose, 
  onIngestTask, 
  onIngestIdea,
  showToast 
}) {
  const [activeTab, setActiveTab] = useState('camera'); // 'camera' | 'upload' | 'simulate'
  const [isScanning, setIsScanning] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [scannedResult, setScannedResult] = useState(null);
  const [isProcessingAI, setIsProcessingAI] = useState(false);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const animationFrameRef = useRef(null);
  const streamRef = useRef(null);

  // Stop camera stream
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    setIsScanning(false);
  };

  // Start camera stream
  const startCamera = async () => {
    setCameraError('');
    setScannedResult(null);

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setCameraError('Camera access is not supported by your browser. Please use the Upload or Simulate tab.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 640 }, height: { ideal: 640 } }
      });
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.setAttribute('playsinline', 'true');
        await videoRef.current.play();
        setIsScanning(true);
        scanLoop();
      }
    } catch (err) {
      console.warn('Camera stream error:', err);
      setCameraError('Could not access camera. Please check camera permissions or try the Upload tab.');
      setIsScanning(false);
    }
  };

  const scanLoop = async () => {
    if (!videoRef.current || videoRef.current.readyState < 2) {
      animationFrameRef.current = requestAnimationFrame(scanLoop);
      return;
    }

    try {
      const result = await scanVideoFrame(videoRef.current, canvasRef.current);
      if (result) {
        handleCodeDetected(result);
        stopCamera();
        return;
      }
    } catch (e) {
      // continue loop
    }

    animationFrameRef.current = requestAnimationFrame(scanLoop);
  };

  // Handle scanned payload
  const handleCodeDetected = async (result) => {
    setScannedResult(result);
    if (showToast) showToast('QR Code successfully decoded!');

    // If it is a plain text instruction, run it through Gemini canonicalizer
    if (result.parsed?.kind === 'text_instruction') {
      setIsProcessingAI(true);
      try {
        const canonical = await canonicalizeInstruction(result.parsed.text);
        setScannedResult(prev => ({ ...prev, canonicalTask: canonical }));
      } catch (err) {
        console.error('Failed to canonicalize instruction:', err);
      } finally {
        setIsProcessingAI(false);
      }
    }
  };

  // Upload image handler
  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const res = await decodeQRCodeFromImageFile(file);
      if (res) {
        handleCodeDetected(res);
      } else {
        if (showToast) showToast('No readable QR code found in this image.');
      }
    } catch (err) {
      if (showToast) showToast('Failed to process image for QR code.');
    }
  };

  // Simulate predefined QR codes for instant demonstration
  const handleSimulate = async (type) => {
    if (type === 'voice_instruction') {
      const rawText = "Assign Elena Rostova to review the ZeroWaste food rescue logistics and audit volunteer liability by Friday";
      handleCodeDetected({
        raw: rawText,
        parsed: { kind: 'text_instruction', text: rawText }
      });
    } else if (type === 'canonical_task') {
      const canon = {
        type: 'canonical_task',
        id: `task-qr-${Date.now()}`,
        title: 'Conduct Grid Security Audit on AuraGrid IoT Protocol',
        note: 'Verify cryptographic signatures and automated battery clearing settlement.',
        vertical: 'ideation',
        priority: 'high',
        dueDate: new Date(Date.now() + 86400000 * 7).toISOString().split('T')[0],
        delegate: {
          name: 'Leo Takahashi',
          role: 'Principal Solution Builder',
          avatar: '🛠️',
          badge: 'Security Lead'
        },
        steps: [
          { id: 's-1', title: 'Audit ESP32 firmware TLS certificates', completed: true },
          { id: 's-2', title: 'Simulate 1,000 parallel microgrid transactions', completed: false },
          { id: 's-3', title: 'Publish audit report to ecosystem partners', completed: false }
        ]
      };
      setScannedResult({
        raw: JSON.stringify(canon),
        parsed: { kind: 'canonical_task', data: canon }
      });
      if (showToast) showToast('Simulated Canonical Task QR scanned!');
    } else if (type === 'new_idea') {
      const ideaPayload = {
        type: 'ideation_hub_idea',
        id: `idea-qr-${Date.now()}`,
        title: 'SolarDrone: Autonomous Reforestation Seed Drop',
        problem: 'Wildfire-damaged mountain slopes cannot be reached safely by human planting teams.',
        solution: 'Swarm drones equipped with native seed pods and solar charging stations that replant high-altitude forests.',
        category: 'GreenTech',
        stage: 'ideation',
        upvotes: 8,
        delegate: {
          name: 'Dr. Aris Thorne',
          role: 'Think-Tank Senior Strategist',
          avatar: '🧠'
        }
      };
      setScannedResult({
        raw: JSON.stringify(ideaPayload),
        parsed: { kind: 'ideation_hub_idea', data: ideaPayload }
      });
      if (showToast) showToast('Simulated Ideation Hub Idea QR scanned!');
    }
  };

  // Tab change
  useEffect(() => {
    if (isOpen && activeTab === 'camera') {
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [isOpen, activeTab]);

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card qr-modal-card" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(255, 255, 255, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ScanLine size={16} />
            </div>
            <div>
              <h2 className="modal-title" style={{ fontSize: '1.05rem', margin: 0 }}>QR Instruction Scanner</h2>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Scan canonical tasks, instructions, or ecosystem ideas</div>
            </div>
          </div>
          <button className="icon-btn" onClick={onClose} title="Close">
            <X size={16} />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="qr-tabs">
          <button 
            className={`qr-tab-btn ${activeTab === 'camera' ? 'active' : ''}`}
            onClick={() => setActiveTab('camera')}
          >
            <Camera size={14} />
            <span>Live Camera</span>
          </button>
          <button 
            className={`qr-tab-btn ${activeTab === 'upload' ? 'active' : ''}`}
            onClick={() => setActiveTab('upload')}
          >
            <Upload size={14} />
            <span>Upload Image</span>
          </button>
          <button 
            className={`qr-tab-btn ${activeTab === 'simulate' ? 'active' : ''}`}
            onClick={() => setActiveTab('simulate')}
          >
            <Sparkles size={14} />
            <span>Test Presets</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="qr-modal-body">
          {/* TAB 1: CAMERA */}
          {activeTab === 'camera' && (
            <div className="qr-camera-container">
              {cameraError ? (
                <div className="qr-error-box">
                  <AlertCircle size={24} color="#f59e0b" />
                  <div style={{ fontSize: '0.85rem', fontWeight: 500 }}>{cameraError}</div>
                  <button className="btn-secondary" style={{ marginTop: '0.5rem' }} onClick={() => setActiveTab('upload')}>
                    <Upload size={14} />
                    <span>Upload QR Screenshot Instead</span>
                  </button>
                </div>
              ) : (
                <div className="qr-viewfinder">
                  <video ref={videoRef} className="qr-video" />
                  <canvas ref={canvasRef} style={{ display: 'none' }} />
                  {isScanning && (
                    <div className="qr-laser-line" />
                  )}
                  <div className="qr-reticle" />
                  <div className="qr-hint">Position QR code within frame</div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: UPLOAD IMAGE */}
          {activeTab === 'upload' && (
            <div className="qr-upload-box">
              <Upload size={32} color="var(--text-muted)" />
              <div style={{ fontSize: '0.9rem', fontWeight: 600, marginTop: '0.5rem' }}>Select or drop a QR code image</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-faint)', marginBottom: '1rem' }}>Supports PNG, JPEG, and WebP screenshots</div>
              <label className="btn-primary" style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <Camera size={14} />
                <span>Choose Image File</span>
                <input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} />
              </label>
            </div>
          )}

          {/* TAB 3: SIMULATE PRESETS */}
          {activeTab === 'simulate' && (
            <div className="qr-presets-container">
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.6rem' }}>
                Simulate instant QR scans to test canonical delegation workflows:
              </div>
              
              <div className="qr-preset-card" onClick={() => handleSimulate('canonical_task')}>
                <div className="qr-preset-icon">📋</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.84rem', fontWeight: 600 }}>Canonical Task with Delegate</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Imports an engineering security audit assigned to Leo Takahashi</div>
                </div>
                <ArrowRight size={14} color="var(--text-muted)" />
              </div>

              <div className="qr-preset-card" onClick={() => handleSimulate('new_idea')}>
                <div className="qr-preset-icon">💡</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.84rem', fontWeight: 600 }}>Ideation Hub Idea QR</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>SolarDrone seed planting idea assigned to Dr. Aris Thorne</div>
                </div>
                <ArrowRight size={14} color="var(--text-muted)" />
              </div>

              <div className="qr-preset-card" onClick={() => handleSimulate('voice_instruction')}>
                <div className="qr-preset-icon">🎙️</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.84rem', fontWeight: 600 }}>Raw Spoken Instruction QR</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Processes through Gemini AI to auto-delegate to Elena Rostova</div>
                </div>
                <ArrowRight size={14} color="var(--text-muted)" />
              </div>
            </div>
          )}

          {/* DECODED RESULT PREVIEW */}
          {scannedResult && (
            <div className="qr-result-box">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', color: '#10b981', fontSize: '0.8rem', fontWeight: 600 }}>
                  <CheckCircle2 size={15} />
                  <span>Payload Decoded</span>
                </span>
                <button 
                  className="icon-btn" 
                  style={{ width: 22, height: 22 }}
                  onClick={() => {
                    navigator.clipboard?.writeText(scannedResult.raw);
                    if (showToast) showToast('Copied raw QR text');
                  }}
                  title="Copy payload"
                >
                  <Copy size={12} />
                </button>
              </div>

              {/* Canonical Task Result */}
              {scannedResult.parsed?.kind === 'canonical_task' && (
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{scannedResult.parsed.data.title}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>{scannedResult.parsed.data.note}</div>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '8px' }}>
                    <div className="delegate-badge">
                      <span>{scannedResult.parsed.data.delegate?.avatar || '⚡'}</span>
                      <span>{scannedResult.parsed.data.delegate?.name}</span>
                    </div>
                    <span style={{ fontSize: '0.72rem', color: '#f59e0b', fontWeight: 600 }}>
                      Priority: {scannedResult.parsed.data.priority}
                    </span>
                  </div>

                  <button 
                    className="btn-primary" 
                    style={{ width: '100%', marginTop: '0.9rem' }}
                    onClick={() => {
                      if (onIngestTask) onIngestTask(scannedResult.parsed.data);
                      onClose();
                    }}
                  >
                    <span>Ingest into Canonical Tasks</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              )}

              {/* Ideation Hub Idea Result */}
              {scannedResult.parsed?.kind === 'ideation_hub_idea' && (
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{scannedResult.parsed.data.title}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>{scannedResult.parsed.data.problem}</div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '8px' }}>
                    <span className="category-pill">{scannedResult.parsed.data.category}</span>
                    <div className="delegate-badge">
                      <span>{scannedResult.parsed.data.delegate?.avatar || '💡'}</span>
                      <span>{scannedResult.parsed.data.delegate?.name}</span>
                    </div>
                  </div>

                  <button 
                    className="btn-primary" 
                    style={{ width: '100%', marginTop: '0.9rem' }}
                    onClick={() => {
                      if (onIngestIdea) onIngestIdea(scannedResult.parsed.data);
                      onClose();
                    }}
                  >
                    <span>Ingest into Ideation Hub Pipeline</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              )}

              {/* Plain Text with Gemini AI Conversion */}
              {scannedResult.parsed?.kind === 'text_instruction' && (
                <div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Raw Instruction:</div>
                  <div style={{ fontSize: '0.84rem', fontStyle: 'italic', margin: '4px 0 8px 0' }}>"{scannedResult.parsed.text}"</div>

                  {isProcessingAI ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#10b981', fontSize: '0.78rem', padding: '6px 0' }}>
                      <RefreshCw size={14} className="animate-spin" />
                      <span>Gemini LLM is canonicalizing task & assigning delegate...</span>
                    </div>
                  ) : scannedResult.canonicalTask ? (
                    <div style={{ background: 'var(--bg-elevated)', padding: '0.6rem', borderRadius: 'var(--radius-sm)', marginTop: '0.4rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.72rem', color: '#10b981', fontWeight: 600, marginBottom: '2px' }}>
                        <Sparkles size={12} />
                        <span>Canonicalized by Gemini AI</span>
                      </div>
                      <div style={{ fontWeight: 600, fontSize: '0.86rem' }}>{scannedResult.canonicalTask.title}</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px' }}>
                        <div className="delegate-badge">
                          <span>{scannedResult.canonicalTask.delegate.avatar}</span>
                          <span>{scannedResult.canonicalTask.delegate.name}</span>
                        </div>
                      </div>

                      <button 
                        className="btn-primary" 
                        style={{ width: '100%', marginTop: '0.7rem' }}
                        onClick={() => {
                          if (onIngestTask) onIngestTask(scannedResult.canonicalTask);
                          onClose();
                        }}
                      >
                        <span>Confirm & Assign to Delegate</span>
                        <UserCheck size={14} />
                      </button>
                    </div>
                  ) : (
                    <button 
                      className="btn-primary" 
                      style={{ width: '100%', marginTop: '0.6rem' }}
                      onClick={async () => {
                        setIsProcessingAI(true);
                        const canon = await canonicalizeInstruction(scannedResult.parsed.text);
                        setScannedResult(prev => ({ ...prev, canonicalTask: canon }));
                        setIsProcessingAI(false);
                      }}
                    >
                      <Sparkles size={14} />
                      <span>Convert to Canonical Task with Gemini</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
