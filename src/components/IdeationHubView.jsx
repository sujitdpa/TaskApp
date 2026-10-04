import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  ThumbsUp, 
  ArrowRight, 
  QrCode, 
  UserCheck, 
  DollarSign, 
  BrainCircuit, 
  Cpu, 
  Briefcase, 
  Rocket, 
  Plus, 
  Search, 
  Filter, 
  ChevronRight, 
  CheckCircle2, 
  Clock, 
  TrendingUp, 
  Award, 
  Layers, 
  ShieldCheck, 
  X,
  ExternalLink,
  Loader2,
  Users
} from 'lucide-react';

import { 
  PIPELINE_STAGES, 
  getIdeas, 
  createIdea, 
  upvoteIdea, 
  runAIAnalysis, 
  advanceToJudgeQueue, 
  publishCrowdfunding, 
  pledgeToCampaign, 
  advanceToThinkTank, 
  advanceToAIPrototyping, 
  advanceToPartnerPresentation, 
  advanceToVCInvestment, 
  graduateToRealSolution, 
  reassignIdeaDelegate,
  deleteIdea
} from '../services/ideationService.js';

import QRGeneratorModal from './QRGeneratorModal.jsx';
import DelegateModal from './DelegateModal.jsx';

export default function IdeationHubView({ 
  user, 
  showToast, 
  onOpenQRScanner, 
  onOpenVoiceDrawer,
  onSwitchToTasks 
}) {
  const [ideas, setIdeas] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeStageFilter, setActiveStageFilter] = useState('all'); // 'all' | stage id
  const [searchQuery, setSearchQuery] = useState('');

  // Modals state
  const [selectedIdeaForQR, setSelectedIdeaForQR] = useState(null);
  const [selectedIdeaForDelegate, setSelectedIdeaForDelegate] = useState(null);
  const [selectedIdeaForDetail, setSelectedIdeaForDetail] = useState(null);
  const [isNewIdeaModalOpen, setIsNewIdeaModalOpen] = useState(false);

  // New Idea Form state
  const [newTitle, setNewTitle] = useState('');
  const [newProblem, setNewProblem] = useState('');
  const [newSolution, setNewSolution] = useState('');
  const [newCategory, setNewCategory] = useState('GreenTech');
  const [newTargetFunding, setNewTargetFunding] = useState(25000);

  // Action loading state
  const [actionLoadingId, setActionLoadingId] = useState(null);

  const userId = user ? user.id : 'guest';

  // Load ideas on mount
  useEffect(() => {
    loadIdeas();
  }, [user]);

  const loadIdeas = async () => {
    setIsLoading(true);
    try {
      const data = await getIdeas(userId);
      setIdeas(data || []);
    } catch (err) {
      console.error('Failed to load ideas:', err);
      showToast('Error loading ideas from Neon Postgres');
    } finally {
      setIsLoading(false);
    }
  };

  // Upvote Idea
  const handleUpvote = async (idea, e) => {
    e.stopPropagation();
    try {
      const updated = await upvoteIdea(idea, userId);
      setIdeas(prev => prev.map(i => i.id === updated.id ? updated : i));
      showToast(`Upvoted! Total votes: ${updated.upvotes}`);
    } catch (err) {
      showToast('Error recording upvote in Neon');
    }
  };

  // Stage 3: Run AI Analysis
  const handleRunAI = async (idea, e) => {
    e.stopPropagation();
    setActionLoadingId(idea.id);
    try {
      const updated = await runAIAnalysis(idea, userId);
      setIdeas(prev => prev.map(i => i.id === updated.id ? updated : i));
      showToast(`AI Analysis complete! Viability Score: ${updated.aiAnalysis?.viabilityScore}/100`);
    } catch (err) {
      showToast('Error running Gemini AI analysis');
    } finally {
      setActionLoadingId(null);
    }
  };

  // Stage 4: Advance to Judge Queue
  const handleAdvanceToJudge = async (idea, e) => {
    e.stopPropagation();
    setActionLoadingId(idea.id);
    try {
      const updated = await advanceToJudgeQueue(idea, userId);
      setIdeas(prev => prev.map(i => i.id === updated.id ? updated : i));
      showToast('Promoted to Judge Workflow Queue!');
    } catch (err) {
      showToast('Error advancing to Judge Queue');
    } finally {
      setActionLoadingId(null);
    }
  };

  // Stage 5: Publish Crowdfunding
  const handlePublishFunding = async (idea, e) => {
    e.stopPropagation();
    setActionLoadingId(idea.id);
    try {
      const updated = await publishCrowdfunding(idea, idea.crowdfunding?.target || 30000, userId);
      setIdeas(prev => prev.map(i => i.id === updated.id ? updated : i));
      showToast('Crowdfunding campaign is now LIVE!');
    } catch (err) {
      showToast('Error publishing crowdfunding campaign');
    } finally {
      setActionLoadingId(null);
    }
  };

  // Pledge funds
  const handlePledge = async (idea, amount, e) => {
    e.stopPropagation();
    try {
      const updated = await pledgeToCampaign(idea, amount, user?.name || 'Backer', userId);
      setIdeas(prev => prev.map(i => i.id === updated.id ? updated : i));
      showToast(`Pledged $${amount}! Total raised: $${updated.crowdfunding?.raised?.toLocaleString()}`);
    } catch (err) {
      showToast('Error pledging funds');
    }
  };

  // Stage 6: Advance to Think-Tank
  const handleAdvanceToThinkTank = async (idea, e) => {
    e.stopPropagation();
    setActionLoadingId(idea.id);
    try {
      const updated = await advanceToThinkTank(idea, userId);
      setIdeas(prev => prev.map(i => i.id === updated.id ? updated : i));
      showToast('Convened Think-Tank Group for strategic refinement!');
    } catch (err) {
      showToast('Error convening Think-Tank');
    } finally {
      setActionLoadingId(null);
    }
  };

  // Stage 7: Advance to AI Prototyping
  const handleAdvanceToPrototype = async (idea, e) => {
    e.stopPropagation();
    setActionLoadingId(idea.id);
    try {
      const updated = await advanceToAIPrototyping(idea, userId);
      setIdeas(prev => prev.map(i => i.id === updated.id ? updated : i));
      showToast('Gemini polished idea into full AI Prototype specs!');
    } catch (err) {
      showToast('Error generating AI Prototype');
    } finally {
      setActionLoadingId(null);
    }
  };

  // Stage 8: Present to Partners
  const handleAdvanceToPartner = async (idea, e) => {
    e.stopPropagation();
    setActionLoadingId(idea.id);
    try {
      const updated = await advanceToPartnerPresentation(idea, 'Google Cloud Ecosystem & Open Source Foundation', userId);
      setIdeas(prev => prev.map(i => i.id === updated.id ? updated : i));
      showToast('Presented to Partners! Strategic LOI confirmed.');
    } catch (err) {
      showToast('Error presenting to partners');
    } finally {
      setActionLoadingId(null);
    }
  };

  // Stage 9: Pitch to VC
  const handleAdvanceToVC = async (idea, e) => {
    e.stopPropagation();
    setActionLoadingId(idea.id);
    try {
      const updated = await advanceToVCInvestment(idea, '$1,500,000 Seed', '$7,500,000', userId);
      setIdeas(prev => prev.map(i => i.id === updated.id ? updated : i));
      showToast('VC Term Sheet Closed! $1.5M Seed Round Secured.');
    } catch (err) {
      showToast('Error completing VC round');
    } finally {
      setActionLoadingId(null);
    }
  };

  // Stage 10: Graduate to Real Solution
  const handleGraduate = async (idea, e) => {
    e.stopPropagation();
    setActionLoadingId(idea.id);
    try {
      const updated = await graduateToRealSolution(idea, userId);
      setIdeas(prev => prev.map(i => i.id === updated.id ? updated : i));
      showToast('Idea graduated! Solution delivery tasks dispatched into Neon Tasks!');
    } catch (err) {
      showToast('Error graduating to Real Solution');
    } finally {
      setActionLoadingId(null);
    }
  };

  // Create New Idea Form Submission
  const handleCreateIdeaSubmit = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    try {
      const created = await createIdea({
        title: newTitle,
        problem: newProblem,
        solution: newSolution,
        category: newCategory,
        targetFunding: Number(newTargetFunding) || 25000
      }, userId);

      setIdeas(prev => [created, ...prev]);
      setIsNewIdeaModalOpen(false);
      setNewTitle('');
      setNewProblem('');
      setNewSolution('');
      showToast('New idea submitted to Ideation Hub in Neon Postgres!');
    } catch (err) {
      showToast('Error creating idea in Neon');
    }
  };

  // Filter ideas
  const filteredIdeas = ideas.filter(idea => {
    if (activeStageFilter !== 'all' && idea.stage !== activeStageFilter) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        idea.title.toLowerCase().includes(q) ||
        idea.problem.toLowerCase().includes(q) ||
        idea.solution.toLowerCase().includes(q) ||
        idea.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  // Top 4-5 ideas queued for judges
  const judgeQueueIdeas = ideas
    .filter(i => ['voting', 'ai_analysis', 'workflow_queue'].includes(i.stage))
    .sort((a, b) => (b.upvotes || 0) - (a.upvotes || 0))
    .slice(0, 5);

  return (
    <div className="ideation-view">
      {/* Top Banner & Quick Actions */}
      <div className="ideation-header-banner">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '1.1rem' }}>💡</span>
            <h1 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0 }}>Ideation Hub</h1>
            <span className="pipeline-pill-badge">Vertical #1</span>
          </div>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', margin: '4px 0 0 0' }}>
            From voice/QR idea generation to ecosystem upvoting, AI analysis, crowdsourced funding, and VC investment rounds.
          </p>
        </div>

        <div className="ideation-banner-actions">
          <button 
            className="btn-secondary"
            onClick={onOpenQRScanner}
            title="Scan QR to Ingest Idea or Task"
          >
            <QrCode size={14} />
            <span>Scan QR</span>
          </button>

          <button 
            className="btn-secondary"
            onClick={onOpenVoiceDrawer}
            title="Speak Voice Instruction"
          >
            <span>🎙️</span>
            <span>Voice Ingest</span>
          </button>

          <button 
            className="btn-primary"
            onClick={() => setIsNewIdeaModalOpen(true)}
          >
            <Plus size={15} />
            <span>Submit Idea</span>
          </button>
        </div>
      </div>

      {/* Top 4-5 Judge Workflow Queue Banner */}
      {judgeQueueIdeas.length > 0 && (
        <div className="judge-queue-panel">
          <div className="judge-queue-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Award size={15} color="#f59e0b" />
              <span style={{ fontWeight: 700, fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Workflow Queue: Top {judgeQueueIdeas.length} Voted Ideas
              </span>
            </div>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              Power Users & Judges analyze and advance to Crowdfunding
            </span>
          </div>

          <div className="judge-queue-list">
            {judgeQueueIdeas.map((qIdea, idx) => (
              <div 
                key={qIdea.id} 
                className="judge-queue-item"
                onClick={() => setSelectedIdeaForDetail(qIdea)}
              >
                <div className="queue-rank-badge">#{idx + 1}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.82rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {qIdea.title}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                    <span>👍 {qIdea.upvotes} votes</span>
                    <span>•</span>
                    <span className="category-pill-xs">{qIdea.category}</span>
                    <span>•</span>
                    <span style={{ color: '#10b981' }}>
                      {qIdea.aiAnalysis ? `AI Viability: ${qIdea.aiAnalysis.viabilityScore}/100` : 'Pending AI'}
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '4px' }}>
                  {qIdea.stage !== 'workflow_queue' ? (
                    <button 
                      className="btn-queue-action"
                      onClick={(e) => handleAdvanceToJudge(qIdea, e)}
                      title="Promote to Judge Queue"
                    >
                      <span>Prioritize</span>
                      <ArrowRight size={12} />
                    </button>
                  ) : (
                    <button 
                      className="btn-queue-action active"
                      onClick={(e) => handlePublishFunding(qIdea, e)}
                      title="Launch Crowdfund Campaign"
                    >
                      <span>Launch Fund</span>
                      <DollarSign size={12} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 10-Stage Horizontal Scrollable Pipeline Stepper */}
      <div className="pipeline-stepper-container">
        <div className="pipeline-stepper-scroll">
          <button 
            className={`pipeline-step-pill ${activeStageFilter === 'all' ? 'active' : ''}`}
            onClick={() => setActiveStageFilter('all')}
          >
            <span>All Pipeline</span>
            <span className="step-pill-count">{ideas.length}</span>
          </button>

          {PIPELINE_STAGES.map((st) => {
            const count = ideas.filter(i => i.stage === st.id).length;
            const isActive = activeStageFilter === st.id;
            return (
              <button 
                key={st.id}
                className={`pipeline-step-pill ${isActive ? 'active' : ''}`}
                onClick={() => setActiveStageFilter(st.id)}
                title={st.description}
              >
                <span>{st.icon}</span>
                <span>{st.number}. {st.shortName}</span>
                {count > 0 && <span className="step-pill-count">{count}</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Search Input Bar */}
      <div style={{ marginBottom: '1rem', position: 'relative' }}>
        <Search size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
        <input 
          className="modal-input"
          style={{ paddingLeft: '2.3rem' }}
          type="text"
          placeholder="Filter ideas by keyword, category, or problem statement..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
        />
      </div>

      {/* Ideas Grid / Stream */}
      {isLoading ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '3.5rem 1rem', gap: '0.6rem', color: 'var(--text-muted)' }}>
          <Loader2 size={24} className="animate-spin" color="var(--text)" />
          <span style={{ fontSize: '0.85rem' }}>Synchronizing Ideation Hub with Neon Postgres...</span>
        </div>
      ) : filteredIdeas.length === 0 ? (
        <div className="empty-state">
          <div className="empty-title">No ideas found in this stage</div>
          <div className="empty-desc">
            Submit a new idea, scan a QR code, or use Voice Ingest to seed the pipeline.
          </div>
          <button className="btn-primary" style={{ marginTop: '0.8rem' }} onClick={() => setIsNewIdeaModalOpen(true)}>
            <Plus size={14} />
            <span>Submit First Idea</span>
          </button>
        </div>
      ) : (
        <div className="ideas-grid">
          {filteredIdeas.map((idea) => {
            const currentStageMeta = PIPELINE_STAGES.find(s => s.id === idea.stage) || PIPELINE_STAGES[0];
            const isActionLoading = actionLoadingId === idea.id;

            return (
              <div 
                key={idea.id} 
                className="idea-card"
                onClick={() => setSelectedIdeaForDetail(idea)}
              >
                {/* Top Card Bar: Category, Stage Badge, and QR Button */}
                <div className="idea-card-header">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span className="category-pill">{idea.category}</span>
                    <span className={`stage-tag ${currentStageMeta.badgeClass}`}>
                      <span>{currentStageMeta.icon}</span>
                      <span>{currentStageMeta.name}</span>
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    {/* QR Code Share Button */}
                    <button 
                      className="icon-btn-card"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedIdeaForQR(idea);
                      }}
                      title="Generate QR code for this idea"
                    >
                      <QrCode size={13} />
                    </button>
                  </div>
                </div>

                {/* Title & Problem / Solution summary */}
                <h3 className="idea-card-title">{idea.title}</h3>
                <p className="idea-card-snippet">{idea.problem || idea.solution}</p>

                {/* Stage-Specific Key Highlights */}
                {/* 1. AI Analysis Highlight */}
                {idea.aiAnalysis && (
                  <div className="idea-metric-box">
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Gemini AI Viability:</span>
                      <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#10b981' }}>
                        {idea.aiAnalysis.viabilityScore} / 100
                      </span>
                    </div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-faint)', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {idea.aiAnalysis.marketSizeAssessment}
                    </div>
                  </div>
                )}

                {/* 2. Crowdfunding Progress Bar */}
                {idea.crowdfunding && idea.crowdfunding.status !== 'draft' && (
                  <div className="idea-funding-box">
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.72rem', marginBottom: '3px' }}>
                      <span style={{ fontWeight: 600 }}>${idea.crowdfunding.raised?.toLocaleString()}</span>
                      <span style={{ color: 'var(--text-muted)' }}>Target: ${idea.crowdfunding.target?.toLocaleString()}</span>
                    </div>
                    <div className="funding-progress-track">
                      <div 
                        className="funding-progress-fill" 
                        style={{ width: `${Math.min(100, Math.round((idea.crowdfunding.raised / idea.crowdfunding.target) * 100))}%` }} 
                      />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.68rem', color: 'var(--text-faint)', marginTop: '3px' }}>
                      <span>{idea.crowdfunding.backers} Backers</span>
                      <span>{Math.round((idea.crowdfunding.raised / idea.crowdfunding.target) * 100)}% Funded</span>
                    </div>
                  </div>
                )}

                {/* 3. VC Round Highlight */}
                {idea.vcRound && idea.vcRound.status === 'closed' && (
                  <div className="idea-vc-closed-box">
                    <Briefcase size={12} color="#3b82f6" />
                    <span>$1.5M Seed Round Closed @ $7.5M Valuation</span>
                  </div>
                )}

                {/* 4. Real Solution Highlight */}
                {idea.stage === 'built_solution' && (
                  <div className="idea-solution-box">
                    <Rocket size={12} color="#10b981" />
                    <span>Real Solution Dispatched • {idea.solutionTasks?.length || 4} Tasks in Neon</span>
                  </div>
                )}

                {/* Footer: Delegate Assignment & Primary Next-Stage Trigger */}
                <div className="idea-card-footer">
                  {/* Delegate Pill */}
                  <div 
                    className="delegate-badge-clickable"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedIdeaForDelegate(idea);
                    }}
                    title="Click to assign or reassign delegate"
                  >
                    <span>{idea.delegate?.avatar || '⚡'}</span>
                    <span>{idea.delegate?.name || 'Assign Delegate'}</span>
                  </div>

                  {/* Actions Area */}
                  <div className="card-actions-row">
                    {/* Upvote Button */}
                    <button 
                      className={`upvote-btn ${idea.voters?.includes(userId) ? 'upvoted' : ''}`}
                      onClick={(e) => handleUpvote(idea, e)}
                      title="Upvote idea"
                    >
                      <ThumbsUp size={13} />
                      <span>{idea.upvotes || 1}</span>
                    </button>

                    {/* Sequential Pipeline Next-Action Trigger */}
                    {idea.stage === 'ideation' && (
                      <button 
                        className="action-step-btn"
                        onClick={(e) => handleRunAI(idea, e)}
                        disabled={isActionLoading}
                      >
                        {isActionLoading ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
                        <span>AI Viability</span>
                      </button>
                    )}

                    {idea.stage === 'voting' && (
                      <button 
                        className="action-step-btn"
                        onClick={(e) => handleRunAI(idea, e)}
                        disabled={isActionLoading}
                      >
                        {isActionLoading ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
                        <span>Run AI</span>
                      </button>
                    )}

                    {idea.stage === 'ai_analysis' && (
                      <button 
                        className="action-step-btn"
                        onClick={(e) => handleAdvanceToJudge(idea, e)}
                        disabled={isActionLoading}
                      >
                        <Award size={12} />
                        <span>Queue for Judge</span>
                      </button>
                    )}

                    {idea.stage === 'workflow_queue' && (
                      <button 
                        className="action-step-btn"
                        onClick={(e) => handlePublishFunding(idea, e)}
                        disabled={isActionLoading}
                      >
                        <DollarSign size={12} />
                        <span>Launch Campaign</span>
                      </button>
                    )}

                    {idea.stage === 'crowdfunding' && (
                      <button 
                        className="action-step-btn"
                        onClick={(e) => handleAdvanceToThinkTank(idea, e)}
                        disabled={isActionLoading}
                      >
                        <BrainCircuit size={12} />
                        <span>To Think-Tank</span>
                      </button>
                    )}

                    {idea.stage === 'think_tank' && (
                      <button 
                        className="action-step-btn"
                        onClick={(e) => handleAdvanceToPrototype(idea, e)}
                        disabled={isActionLoading}
                      >
                        <Cpu size={12} />
                        <span>AI Prototype</span>
                      </button>
                    )}

                    {idea.stage === 'ai_prototyping' && (
                      <button 
                        className="action-step-btn"
                        onClick={(e) => handleAdvanceToPartner(idea, e)}
                        disabled={isActionLoading}
                      >
                        <Users size={12} />
                        <span>Pitch Partners</span>
                      </button>
                    )}

                    {idea.stage === 'partner_presentation' && (
                      <button 
                        className="action-step-btn"
                        onClick={(e) => handleAdvanceToVC(idea, e)}
                        disabled={isActionLoading}
                      >
                        <Briefcase size={12} />
                        <span>Pitch VC Round</span>
                      </button>
                    )}

                    {idea.stage === 'vc_investment' && (
                      <button 
                        className="action-step-btn"
                        onClick={(e) => handleGraduate(idea, e)}
                        disabled={isActionLoading}
                      >
                        <Rocket size={12} />
                        <span>Build Solution</span>
                      </button>
                    )}

                    {idea.stage === 'built_solution' && (
                      <button 
                        className="action-step-btn active-done"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (onSwitchToTasks) onSwitchToTasks();
                        }}
                      >
                        <CheckCircle2 size={12} />
                        <span>View Tasks</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* DETAIL / DOSSIER MODAL */}
      {selectedIdeaForDetail && (
        <div className="modal-backdrop" onClick={() => setSelectedIdeaForDetail(null)}>
          <div className="modal-card idea-detail-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className="category-pill">{selectedIdeaForDetail.category}</span>
                <span className={`stage-tag ${(PIPELINE_STAGES.find(s => s.id === selectedIdeaForDetail.stage) || PIPELINE_STAGES[0]).badgeClass}`}>
                  {(PIPELINE_STAGES.find(s => s.id === selectedIdeaForDetail.stage) || PIPELINE_STAGES[0]).name}
                </span>
              </div>
              <button className="icon-btn" onClick={() => setSelectedIdeaForDetail(null)}>
                <X size={16} />
              </button>
            </div>

            <div className="modal-body" style={{ maxHeight: '75vh', overflowY: 'auto' }}>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 700, margin: '0 0 0.5rem 0' }}>
                {selectedIdeaForDetail.title}
              </h2>

              {/* Problem & Solution */}
              <div className="detail-section">
                <div style={{ fontSize: '0.74rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  Problem Statement
                </div>
                <div style={{ fontSize: '0.86rem', marginTop: '3px' }}>
                  {selectedIdeaForDetail.problem || 'Not specified'}
                </div>
              </div>

              <div className="detail-section" style={{ marginTop: '0.6rem' }}>
                <div style={{ fontSize: '0.74rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  Proposed Solution
                </div>
                <div style={{ fontSize: '0.86rem', marginTop: '3px' }}>
                  {selectedIdeaForDetail.solution || 'Not specified'}
                </div>
              </div>

              {/* Delegate & Ecosystem Responsibility */}
              <div className="detail-section" style={{ marginTop: '0.8rem', background: 'var(--bg-elevated)', padding: '0.6rem', borderRadius: 'var(--radius-sm)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ fontSize: '0.74rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                    Assigned Ecosystem Delegate
                  </div>
                  <button 
                    className="btn-link"
                    style={{ fontSize: '0.74rem' }}
                    onClick={() => {
                      setSelectedIdeaForDelegate(selectedIdeaForDetail);
                    }}
                  >
                    Change Delegate
                  </button>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                  <span style={{ fontSize: '1.2rem' }}>{selectedIdeaForDetail.delegate?.avatar || '⚡'}</span>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.86rem' }}>{selectedIdeaForDetail.delegate?.name}</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{selectedIdeaForDetail.delegate?.role}</div>
                  </div>
                </div>
              </div>

              {/* Crowdfunding Pledging widget if active */}
              {selectedIdeaForDetail.crowdfunding && (
                <div className="detail-section" style={{ marginTop: '0.8rem', border: '1px solid var(--border)', padding: '0.8rem', borderRadius: 'var(--radius-sm)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.85rem' }}>💰 Crowdsourced Funding Campaign</span>
                    <span className="category-pill-xs">{selectedIdeaForDetail.crowdfunding.status?.toUpperCase()}</span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', margin: '8px 0 4px 0' }}>
                    <span style={{ fontSize: '1.3rem', fontWeight: 800 }}>${selectedIdeaForDetail.crowdfunding.raised?.toLocaleString()}</span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>raised of ${selectedIdeaForDetail.crowdfunding.target?.toLocaleString()} goal</span>
                  </div>

                  <div className="funding-progress-track">
                    <div 
                      className="funding-progress-fill" 
                      style={{ width: `${Math.min(100, Math.round((selectedIdeaForDetail.crowdfunding.raised / selectedIdeaForDetail.crowdfunding.target) * 100))}%` }} 
                    />
                  </div>

                  {/* Pledge simulation buttons */}
                  <div style={{ marginTop: '0.8rem' }}>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Simulate Ecosystem Pledge:</div>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button className="btn-secondary" style={{ flex: 1, padding: '0.35rem' }} onClick={(e) => handlePledge(selectedIdeaForDetail, 50, e)}>
                        +$50
                      </button>
                      <button className="btn-secondary" style={{ flex: 1, padding: '0.35rem' }} onClick={(e) => handlePledge(selectedIdeaForDetail, 250, e)}>
                        +$250
                      </button>
                      <button className="btn-secondary" style={{ flex: 1, padding: '0.35rem' }} onClick={(e) => handlePledge(selectedIdeaForDetail, 1000, e)}>
                        +$1,000
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* AI Analysis section */}
              {selectedIdeaForDetail.aiAnalysis && (
                <div className="detail-section" style={{ marginTop: '0.8rem', background: 'rgba(16, 185, 129, 0.08)', padding: '0.8rem', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#10b981', fontWeight: 700, fontSize: '0.84rem' }}>
                    <Sparkles size={14} />
                    <span>Gemini AI Viability Report ({selectedIdeaForDetail.aiAnalysis.viabilityScore}/100)</span>
                  </div>
                  <div style={{ fontSize: '0.8rem', marginTop: '6px' }}>
                    <strong>Market Potential:</strong> {selectedIdeaForDetail.aiAnalysis.marketSizeAssessment}
                  </div>
                  <div style={{ fontSize: '0.8rem', marginTop: '4px' }}>
                    <strong>Competitive Moat:</strong> {selectedIdeaForDetail.aiAnalysis.competitiveMoat}
                  </div>
                </div>
              )}

              {/* Think-Tank Synthesis */}
              {selectedIdeaForDetail.thinkTank && (
                <div className="detail-section" style={{ marginTop: '0.8rem', background: 'var(--bg-elevated)', padding: '0.8rem', borderRadius: 'var(--radius-sm)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, fontSize: '0.84rem' }}>
                    <BrainCircuit size={14} color="#8b5cf6" />
                    <span>Think-Tank Strategic Synthesis</span>
                  </div>
                  <div style={{ fontSize: '0.8rem', marginTop: '4px' }}>
                    <strong>Strategic Pivot:</strong> {selectedIdeaForDetail.thinkTank.strategicPivot}
                  </div>
                  <div style={{ fontSize: '0.8rem', marginTop: '4px' }}>
                    <strong>Business Model:</strong> {selectedIdeaForDetail.thinkTank.businessModel}
                  </div>
                </div>
              )}

              {/* AI Prototype Blueprint */}
              {selectedIdeaForDetail.prototype && (
                <div className="detail-section" style={{ marginTop: '0.8rem', background: 'var(--bg-elevated)', padding: '0.8rem', borderRadius: 'var(--radius-sm)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, fontSize: '0.84rem' }}>
                    <Cpu size={14} color="#06b6d4" />
                    <span>AI Prototype Architecture Blueprint</span>
                  </div>
                  <div style={{ fontSize: '0.8rem', marginTop: '4px' }}>
                    <strong>Architecture:</strong> {selectedIdeaForDetail.prototype.architectureSummary}
                  </div>
                  <div style={{ fontSize: '0.8rem', marginTop: '4px' }}>
                    <strong>Tech Stack:</strong> {Array.isArray(selectedIdeaForDetail.prototype.techStack) ? selectedIdeaForDetail.prototype.techStack.join(', ') : 'React 19, Neon Postgres, Gemini AI'}
                  </div>
                </div>
              )}

              {/* VC Investment */}
              {selectedIdeaForDetail.vcRound && (
                <div className="detail-section" style={{ marginTop: '0.8rem', background: 'var(--bg-elevated)', padding: '0.8rem', borderRadius: 'var(--radius-sm)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, fontSize: '0.84rem' }}>
                    <Briefcase size={14} color="#3b82f6" />
                    <span>Venture Capital Term Sheet</span>
                  </div>
                  <div style={{ fontSize: '0.8rem', marginTop: '4px' }}>
                    <strong>Target Round:</strong> {selectedIdeaForDetail.vcRound.target ? `$${selectedIdeaForDetail.vcRound.target.toLocaleString()}` : '$1.5M Seed'}
                  </div>
                  <div style={{ fontSize: '0.8rem', marginTop: '4px' }}>
                    <strong>Pre-Money Valuation:</strong> ${selectedIdeaForDetail.vcRound.valuation?.toLocaleString() || '7,500,000'}
                  </div>
                </div>
              )}

              {/* Real Solution Tasks */}
              {selectedIdeaForDetail.solutionTasks && selectedIdeaForDetail.solutionTasks.length > 0 && (
                <div className="detail-section" style={{ marginTop: '0.8rem', background: 'rgba(16, 185, 129, 0.08)', padding: '0.8rem', borderRadius: 'var(--radius-sm)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, fontSize: '0.84rem', color: '#10b981' }}>
                    <Rocket size={14} />
                    <span>Real Solution Execution Tasks (Saved in Neon DB)</span>
                  </div>
                  <div style={{ marginTop: '6px' }}>
                    {selectedIdeaForDetail.solutionTasks.map(t => (
                      <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', padding: '3px 0' }}>
                        <CheckCircle2 size={13} color={t.completed ? '#10b981' : 'var(--text-muted)'} />
                        <span style={{ textDecoration: t.completed ? 'line-through' : 'none' }}>{t.title}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="modal-footer" style={{ marginTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <button 
                className="btn-secondary"
                onClick={() => {
                  setSelectedIdeaForQR(selectedIdeaForDetail);
                }}
              >
                <QrCode size={14} />
                <span>Show QR Code</span>
              </button>

              <button 
                className="btn-primary"
                onClick={() => setSelectedIdeaForDetail(null)}
              >
                <span>Done</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SUBMIT NEW IDEA MODAL */}
      {isNewIdeaModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsNewIdeaModalOpen(false)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(255, 255, 255, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  💡
                </div>
                <div>
                  <h2 className="modal-title" style={{ fontSize: '1.05rem', margin: 0 }}>Submit New Idea</h2>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Initiate Stage 1 in the Ideation Hub pipeline</div>
                </div>
              </div>
              <button className="icon-btn" onClick={() => setIsNewIdeaModalOpen(false)}>
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleCreateIdeaSubmit}>
              <div style={{ marginTop: '0.8rem' }}>
                <label style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 500, display: 'block', marginBottom: '3px' }}>
                  Idea Title *
                </label>
                <input 
                  className="modal-input"
                  placeholder="e.g. AeroClean: Micro-Sensor Air Filtration Network"
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  required
                  autoFocus
                />
              </div>

              <div style={{ marginTop: '0.8rem' }}>
                <label style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 500, display: 'block', marginBottom: '3px' }}>
                  Problem Statement
                </label>
                <textarea 
                  className="modal-textarea"
                  rows={2}
                  placeholder="What friction, inefficiency, or pain point does this solve?"
                  value={newProblem}
                  onChange={e => setNewProblem(e.target.value)}
                />
              </div>

              <div style={{ marginTop: '0.8rem' }}>
                <label style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 500, display: 'block', marginBottom: '3px' }}>
                  Proposed Solution
                </label>
                <textarea 
                  className="modal-textarea"
                  rows={2}
                  placeholder="How does your technology or ecosystem model solve it?"
                  value={newSolution}
                  onChange={e => setNewSolution(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', gap: '8px', marginTop: '0.8rem' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 500, display: 'block', marginBottom: '3px' }}>
                    Category
                  </label>
                  <select 
                    className="modal-input"
                    value={newCategory}
                    onChange={e => setNewCategory(e.target.value)}
                  >
                    <option value="GreenTech">GreenTech</option>
                    <option value="HealthTech">HealthTech</option>
                    <option value="FinTech">FinTech</option>
                    <option value="AI/ML">AI / Machine Learning</option>
                    <option value="Social Good">Social Good</option>
                    <option value="Hardware / IoT">Hardware / IoT</option>
                  </select>
                </div>

                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 500, display: 'block', marginBottom: '3px' }}>
                    Target Crowdfund ($)
                  </label>
                  <input 
                    className="modal-input"
                    type="number"
                    step="5000"
                    value={newTargetFunding}
                    onChange={e => setNewTargetFunding(e.target.value)}
                  />
                </div>
              </div>

              <div style={{ marginTop: '1.2rem', display: 'flex', gap: '8px' }}>
                <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={() => setIsNewIdeaModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" style={{ flex: 1.5 }}>
                  <Plus size={14} />
                  <span>Submit to Neon Hub</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QR GENERATOR MODAL */}
      <QRGeneratorModal 
        isOpen={Boolean(selectedIdeaForQR)}
        onClose={() => setSelectedIdeaForQR(null)}
        item={selectedIdeaForQR}
        type="idea"
        showToast={showToast}
      />

      {/* DELEGATE MODAL */}
      <DelegateModal 
        isOpen={Boolean(selectedIdeaForDelegate)}
        onClose={() => setSelectedIdeaForDelegate(null)}
        targetItem={selectedIdeaForDelegate}
        currentDelegate={selectedIdeaForDelegate?.delegate}
        onSelectDelegate={async (newDelegate) => {
          if (!selectedIdeaForDelegate) return;
          try {
            const updated = await reassignIdeaDelegate(selectedIdeaForDelegate, newDelegate, userId);
            setIdeas(prev => prev.map(i => i.id === updated.id ? updated : i));
            if (selectedIdeaForDetail?.id === updated.id) {
              setSelectedIdeaForDetail(updated);
            }
          } catch (e) {
            showToast('Error reassigning delegate in Neon');
          }
        }}
        showToast={showToast}
      />
    </div>
  );
}
