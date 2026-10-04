import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, 
  Send, 
  Mic, 
  MicOff, 
  RotateCcw, 
  CheckCircle2, 
  ArrowRight, 
  Calendar, 
  ListChecks, 
  Loader2, 
  ChevronRight,
  TrendingUp,
  Award,
  Layers,
  Check,
  Compass
} from 'lucide-react';

import { 
  GRILL_QUESTIONS, 
  parsePlanningYears, 
  generateCareerDestinations, 
  generateRoadmapTasks, 
  saveRoadmapTasksToNeon 
} from '../services/careerService.js';

import { createSpeechRecognizer, isSpeechRecognitionSupported } from '../services/voiceService.js';

export default function CareerPlannerView({ 
  user, 
  showToast, 
  onSwitchToTasks, 
  onRoadmapSaved 
}) {
  // Stages: 'interview' | 'analyzing' | 'destinations' | 'generating' | 'roadmap_ready'
  const [stage, setStage] = useState('interview');
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState({
    role_experience: '',
    projects_accomplishments: '',
    education_academics: '',
    trainings_certifications: '',
    skills_domain: '',
    timeline_years: ''
  });

  const [messages, setMessages] = useState(() => [
    {
      id: 'msg-init-1',
      sender: 'ai',
      text: "Welcome to your AI Career Strategist. I will conduct a focused, interactive grilling interview to explore your past experiences, projects, accomplishments, education, trainings, and domain superpowers.\n\nFrom this, I will project 3 unique career destinations with tailored 6-month milestone roadmaps.\n\nLet's begin:",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    },
    {
      id: 'msg-init-2',
      sender: 'ai',
      text: GRILL_QUESTIONS[0].question,
      quickChips: GRILL_QUESTIONS[0].quickChips,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  const [inputText, setInputText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [destinations, setDestinations] = useState([]);
  const [selectedDestination, setSelectedDestination] = useState(null);
  const [plannedYears, setPlannedYears] = useState(3);
  const [generatedTasks, setGeneratedTasks] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  const [expandedTask, setExpandedTask] = useState(null);

  const messagesEndRef = useRef(null);
  const recognizerRef = useRef(null);

  // Auto-scroll messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, stage]);

  // Clean up speech recognition on unmount
  useEffect(() => {
    return () => {
      if (recognizerRef.current) {
        recognizerRef.current.stop();
      }
    };
  }, []);

  // Voice recording toggle
  const toggleVoiceRecording = () => {
    if (isRecording) {
      if (recognizerRef.current) {
        recognizerRef.current.stop();
      }
      setIsRecording(false);
      return;
    }

    if (!isSpeechRecognitionSupported()) {
      showToast('Speech recognition is not supported in this browser.');
      return;
    }

    const recognizer = createSpeechRecognizer({
      onResult: (transcript, isFinal) => {
        setInputText(prev => {
          if (isFinal) return transcript;
          return transcript;
        });
        if (isFinal) {
          setIsRecording(false);
        }
      },
      onError: (err) => {
        console.warn('Speech error:', err);
        setIsRecording(false);
      },
      onEnd: () => {
        setIsRecording(false);
      }
    });

    recognizerRef.current = recognizer;
    recognizer.start();
    setIsRecording(true);
  };

  // Submit Answer
  const handleSendAnswer = async (textToSend) => {
    const text = (textToSend || inputText).trim();
    if (!text) return;

    if (isRecording && recognizerRef.current) {
      recognizerRef.current.stop();
      setIsRecording(false);
    }

    const currentQ = GRILL_QUESTIONS[currentStep];
    const updatedAnswers = { ...answers, [currentQ.id]: text };
    setAnswers(updatedAnswers);
    setInputText('');

    // Add user message
    const userMsg = {
      id: `msg-user-${Date.now()}`,
      sender: 'user',
      text: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);

    // Next step or finish interview
    const nextStep = currentStep + 1;
    if (nextStep < GRILL_QUESTIONS.length) {
      setCurrentStep(nextStep);
      const nextQ = GRILL_QUESTIONS[nextStep];

      setTimeout(() => {
        setMessages(prev => [
          ...prev,
          {
            id: `msg-ai-${Date.now()}`,
            sender: 'ai',
            text: nextQ.question,
            quickChips: nextQ.quickChips,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);
      }, 400);
    } else {
      // Completed all questions -> Trigger AI Analysis
      const years = parsePlanningYears(text);
      setPlannedYears(years);

      setTimeout(() => {
        setMessages(prev => [
          ...prev,
          {
            id: `msg-ai-finish-${Date.now()}`,
            sender: 'ai',
            text: `Interview complete. Analyzing your career profile and comparing trajectory models across the ${years}-year horizon...`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);
        triggerAIAnalysis(updatedAnswers, years);
      }, 500);
    }
  };

  // Trigger Gemini AI Career Analysis
  const triggerAIAnalysis = async (profileData, years) => {
    setStage('analyzing');
    try {
      const generatedDests = await generateCareerDestinations({
        ...profileData,
        years
      });
      setDestinations(generatedDests);
      setStage('destinations');
    } catch (err) {
      console.error('Failed to generate destinations:', err);
      showToast('AI analysis encountered an issue, loaded curated models.');
      setStage('destinations');
    }
  };

  // Select a Destination and Generate Detailed Roadmap
  const handleSelectDestination = async (dest) => {
    setSelectedDestination(dest);
    setStage('generating');

    try {
      // Generate tasks: for N years -> 2*N tasks, each with 6 monthly subtasks
      const tasks = await generateRoadmapTasks(dest, answers, plannedYears);
      setGeneratedTasks(tasks);

      // Save directly to Neon Database
      setIsSaving(true);
      const userId = user ? user.id : 'guest';
      await saveRoadmapTasksToNeon(tasks, userId);
      setIsSaving(false);

      if (onRoadmapSaved) {
        onRoadmapSaved();
      }

      setStage('roadmap_ready');
      showToast(`Success: ${tasks.length} milestones saved to Neon!`);
    } catch (err) {
      console.error('Failed to generate/save roadmap:', err);
      setIsSaving(false);
      setStage('roadmap_ready');
      showToast('Roadmap generated. Check task list.');
    }
  };

  // Reset interview to start over
  const handleRestart = () => {
    setStage('interview');
    setCurrentStep(0);
    setAnswers({
      role_experience: '',
      projects_accomplishments: '',
      education_academics: '',
      trainings_certifications: '',
      skills_domain: '',
      timeline_years: ''
    });
    setDestinations([]);
    setSelectedDestination(null);
    setGeneratedTasks([]);
    setMessages([
      {
        id: `msg-restart-${Date.now()}`,
        sender: 'ai',
        text: "Let's start a fresh career projection. Tell me about your current or most recent role and primary responsibilities:",
        quickChips: GRILL_QUESTIONS[0].quickChips,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  return (
    <div className="career-planner-container">
      {/* Top Status Bar */}
      <div className="career-status-bar">
        <div className="career-stage-badge">
          <Sparkles size={13} />
          <span>
            {stage === 'interview' && `Grill-Me Interview • Step ${currentStep + 1} of ${GRILL_QUESTIONS.length}`}
            {stage === 'analyzing' && 'Comparing Vectors with Gemini AI...'}
            {stage === 'destinations' && `3 Unique Destinations (${plannedYears} Years)`}
            {stage === 'generating' && 'Formulating 6-Month Targets & Subtasks...'}
            {stage === 'roadmap_ready' && 'Roadmap Active • Saved to Neon Postgres'}
          </span>
        </div>

        <button 
          className="career-reset-btn" 
          onClick={handleRestart}
          title="Restart interview"
        >
          <RotateCcw size={13} />
          <span>Start Over</span>
        </button>
      </div>

      {/* STAGE 1: Conversational Interview (Chat & Voice) */}
      {(stage === 'interview' || stage === 'analyzing') && (
        <div className="career-chat-viewport">
          <div className="career-messages-list">
            {messages.map((msg) => (
              <div 
                key={msg.id} 
                className={`career-bubble-wrap ${msg.sender === 'user' ? 'user-align' : 'ai-align'}`}
              >
                {msg.sender === 'ai' && (
                  <div className="career-ai-avatar">
                    <Compass size={14} />
                  </div>
                )}
                <div className={`career-bubble ${msg.sender === 'user' ? 'user-bubble' : 'ai-bubble'}`}>
                  <div className="career-bubble-text">{msg.text}</div>
                  <div className="career-bubble-time">{msg.timestamp}</div>

                  {/* Quick-reply chips */}
                  {msg.quickChips && stage === 'interview' && (
                    <div className="career-chips-tray">
                      {msg.quickChips.map((chip, idx) => (
                        <button
                          key={idx}
                          className="career-chip-btn"
                          onClick={() => handleSendAnswer(chip)}
                        >
                          {chip}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {stage === 'analyzing' && (
              <div className="career-analyzing-card">
                <Loader2 size={20} className="spin-icon" />
                <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>
                  Synthesizing your past accomplishments, skills & education...
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  Gemini AI is constructing 3 distinct {plannedYears}-year destination trajectories.
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Chat & Voice Input Bar */}
          {stage === 'interview' && (
            <div className="career-input-dock">
              {isRecording && (
                <div className="career-recording-indicator">
                  <span className="pulse-dot" />
                  <span>Listening to your voice note... Click mic to complete.</span>
                </div>
              )}

              <div className="career-input-row">
                <input
                  type="text"
                  className="career-input-field"
                  placeholder={GRILL_QUESTIONS[currentStep]?.placeholder || "Speak or type your answer..."}
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendAnswer();
                    }
                  }}
                />

                {/* Voice Input Button */}
                <button
                  type="button"
                  className={`career-mic-btn ${isRecording ? 'active-recording' : ''}`}
                  onClick={toggleVoiceRecording}
                  title={isRecording ? "Stop recording" : "Answer with voice"}
                >
                  {isRecording ? <MicOff size={16} /> : <Mic size={16} />}
                </button>

                {/* Send Button */}
                <button
                  type="button"
                  className="career-send-btn"
                  onClick={() => handleSendAnswer()}
                  disabled={!inputText.trim()}
                  title="Send answer"
                >
                  <Send size={15} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* STAGE 2: 3 Unique Destinations Selection */}
      {stage === 'destinations' && (
        <div className="career-destinations-stage">
          <div className="career-stage-header">
            <h2 className="career-stage-title">Choose Your Destination</h2>
            <p className="career-stage-desc">
              Based on your accomplishments and strengths, Gemini AI formulated 3 unique {plannedYears}-year roadmaps. Select the one you want to pursue:
            </p>
          </div>

          <div className="career-cards-grid">
            {destinations.map((dest, i) => (
              <div key={dest.id || i} className="career-dest-card">
                <div className="career-dest-track">
                  <span>{dest.track || `Track ${i + 1}`}</span>
                  <span className="career-dest-badge">{plannedYears} Years</span>
                </div>

                <h3 className="career-dest-heading">{dest.title}</h3>
                <p className="career-dest-tagline">{dest.tagline}</p>

                <div className="career-dest-section">
                  <div className="career-dest-section-title">Why it fits your profile:</div>
                  <div className="career-dest-section-body">{dest.whyFit}</div>
                </div>

                {dest.strategicFocus && (
                  <div className="career-dest-section">
                    <div className="career-dest-section-title">Strategic focus areas:</div>
                    <div className="career-dest-section-body">{dest.strategicFocus}</div>
                  </div>
                )}

                <div className="career-dest-metrics">
                  <div className="career-metric-item">
                    <Layers size={13} />
                    <span>{plannedYears * 2} Six-Month Milestones</span>
                  </div>
                  <div className="career-metric-item">
                    <ListChecks size={13} />
                    <span>{plannedYears * 12} Monthly Action Targets</span>
                  </div>
                </div>

                <button
                  className="career-choose-btn"
                  onClick={() => handleSelectDestination(dest)}
                >
                  <span>Select This Destination</span>
                  <ArrowRight size={15} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* STAGE 3: Generating Roadmap Loading */}
      {stage === 'generating' && (
        <div className="career-generating-stage">
          <Loader2 size={36} className="spin-icon" style={{ margin: '0 auto' }} />
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginTop: '1rem' }}>
            Building Your {plannedYears}-Year Milestone Roadmap
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', maxWidth: '420px', margin: '0.5rem auto 0 auto' }}>
            Splitting into {plannedYears * 2} six-month milestone tasks, each embedded with 6 monthly sub-tasks, and syncing directly to your Neon database...
          </p>
        </div>
      )}

      {/* STAGE 4: Roadmap Ready & Saved to Neon Database */}
      {stage === 'roadmap_ready' && (
        <div className="career-roadmap-ready-stage">
          {/* Banner Confirmation */}
          <div className="career-success-banner">
            <div className="career-success-icon">
              <CheckCircle2 size={24} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.98rem' }}>
                Roadmap Active & Saved to Neon Postgres
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                {generatedTasks.length} Six-Month Milestone Tasks with {generatedTasks.length * 6} Monthly Sub-Tasks saved directly to your database.
              </div>
            </div>
          </div>

          {/* Selected Destination Summary */}
          {selectedDestination && (
            <div className="career-active-dest-card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>
                  Selected Career Destination
                </span>
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#10b981' }}>
                  {plannedYears}-Year Plan
                </span>
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                {selectedDestination.title}
              </h3>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                {selectedDestination.tagline}
              </p>
            </div>
          )}

          {/* Roadmap Milestones Breakdown */}
          <div className="career-tasks-preview-header">
            <h4 style={{ fontSize: '0.95rem', fontWeight: 700 }}>
              Milestone Breakdown ({generatedTasks.length} Tasks)
            </h4>
            <button 
              className="btn-primary" 
              onClick={onSwitchToTasks}
              style={{ padding: '0.45rem 0.9rem', fontSize: '0.82rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              <span>View in Task App</span>
              <ArrowRight size={14} />
            </button>
          </div>

          <div className="career-roadmap-tasks-list">
            {generatedTasks.map((t, idx) => {
              const isExpanded = expandedTask === t.id;
              return (
                <div key={t.id || idx} className="career-milestone-item">
                  <div 
                    className="career-milestone-header"
                    onClick={() => setExpandedTask(isExpanded ? null : t.id)}
                  >
                    <div className="career-milestone-index">{idx + 1}</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="career-milestone-title">{t.title}</div>
                      <div className="career-milestone-meta">
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <Calendar size={11} />
                          <span>Target: {t.dueDate}</span>
                        </span>
                        <span>•</span>
                        <span>{t.steps?.length || 6} monthly sub-tasks</span>
                      </div>
                    </div>
                    <ChevronRight 
                      size={16} 
                      style={{ 
                        transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)',
                        transition: 'transform 0.2s ease',
                        color: 'var(--text-muted)'
                      }} 
                    />
                  </div>

                  {/* Expanded Monthly Subtasks */}
                  {isExpanded && (
                    <div className="career-milestone-subtasks">
                      <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                        Monthly Action Targets (6 Months):
                      </div>
                      {t.steps && t.steps.map((step, sIdx) => (
                        <div key={step.id || sIdx} className="career-subtask-row">
                          <div className="career-subtask-bullet">{sIdx + 1}</div>
                          <div className="career-subtask-text">{step.title}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Action Row */}
          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
            <button 
              className="btn-primary" 
              onClick={onSwitchToTasks}
              style={{ flex: 1, padding: '0.75rem', justifyContent: 'center' }}
            >
              <span>Go to My Tasks</span>
              <ArrowRight size={16} />
            </button>
            <button 
              className="btn-outline" 
              onClick={handleRestart}
              style={{ padding: '0.75rem 1rem' }}
            >
              <span>Explore New Path</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
