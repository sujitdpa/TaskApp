import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  CheckCircle2, 
  Clock, 
  Flame, 
  Layers, 
  Database, 
  RefreshCw, 
  Loader2, 
  TrendingUp,
  Brain,
  ShieldCheck
} from 'lucide-react';
import { generateDailyAISummary } from '../../services/geminiService';

export default function AnalyticsView({ 
  tasks, 
  isNeonConnected, 
  onOpenNeonModal,
  onOpenAIModal 
}) {
  const [aiSummary, setAiSummary] = useState(null);
  const [loadingAI, setLoadingAI] = useState(false);

  const fetchAISummary = async () => {
    setLoadingAI(true);
    try {
      const summary = await generateDailyAISummary(tasks);
      setAiSummary(summary);
    } finally {
      setLoadingAI(false);
    }
  };

  useEffect(() => {
    fetchAISummary();
  }, [tasks]);

  const total = tasks.length;
  const completed = tasks.filter(t => t.status === 'completed').length;
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
  const urgentCount = tasks.filter(t => t.priority === 'urgent' && t.status !== 'completed').length;
  const totalMinutes = tasks
    .filter(t => t.status !== 'completed')
    .reduce((acc, t) => acc + (t.estimatedMinutes || 0), 0);

  // Group by category
  const categories = {};
  tasks.forEach(t => {
    const c = t.category || 'General';
    categories[c] = (categories[c] || 0) + 1;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Metric Tiles */}
      <div className="stat-tiles-row">
        <div className="stat-tile">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="stat-label">Completion Velocity</span>
            <CheckCircle2 size={16} color="var(--status-completed)" />
          </div>
          <div className="stat-value">{completionRate}%</div>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
            {completed} of {total} tasks cleared
          </span>
        </div>

        <div className="stat-tile">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="stat-label">Pending Focus Time</span>
            <Clock size={16} color="#60a5fa" />
          </div>
          <div className="stat-value">{Math.round(totalMinutes / 60 * 10) / 10}h</div>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
            ~{totalMinutes} estimated minutes
          </span>
        </div>

        <div className="stat-tile">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="stat-label">High / Urgent Items</span>
            <Flame size={16} color="var(--priority-urgent)" />
          </div>
          <div className="stat-value" style={{ color: urgentCount > 0 ? 'var(--priority-urgent)' : '#ffffff' }}>
            {urgentCount}
          </div>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
            Requires priority focus
          </span>
        </div>

        <div className="stat-tile" style={{ cursor: 'pointer' }} onClick={onOpenNeonModal}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="stat-label">Neon Database</span>
            <Database size={16} color="var(--neon-brand)" />
          </div>
          <div className="stat-value" style={{ fontSize: '1.3rem', color: 'var(--neon-brand)' }}>
            {isNeonConnected ? 'LIVE' : 'LOCAL'}
          </div>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
            {isNeonConnected ? 'Synced to Serverless Cloud' : 'Click to configure Neon'}
          </span>
        </div>
      </div>

      {/* Main Analytics Grid */}
      <div className="analytics-grid">
        {/* Gemini Daily Briefing Card */}
        <div className="analytics-card" style={{
          background: 'linear-gradient(145deg, rgba(22, 29, 49, 0.8) 0%, rgba(15, 20, 34, 0.9) 100%)',
          border: '1px solid rgba(139, 92, 246, 0.25)',
          boxShadow: '0 8px 30px rgba(139, 92, 246, 0.1)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: 'var(--radius-md)',
                background: 'var(--gemini-gradient)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff'
              }}>
                <Brain size={18} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.05rem' }}>Gemini AI Daily Executive Brief</h3>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Generated with free direct intelligence • {aiSummary?.timestamp || 'Just now'}
                </span>
              </div>
            </div>

            <button 
              id="btn-refresh-ai-summary"
              className="ai-card-btn" 
              onClick={fetchAISummary}
              disabled={loadingAI}
            >
              {loadingAI ? <Loader2 size={13} className="animate-spin" /> : <RefreshCw size={13} />}
              <span>Refresh</span>
            </button>
          </div>

          <div style={{ 
            background: 'rgba(255, 255, 255, 0.03)', 
            padding: '1.25rem', 
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--border-subtle)',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.85rem'
          }}>
            <div>
              <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#c084fc', fontWeight: 700 }}>
                🎯 Top Priority Target
              </span>
              <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#ffffff', marginTop: '0.2rem' }}>
                {aiSummary?.focusTask || 'No pending tasks! Enjoy your day.'}
              </div>
            </div>

            <div>
              <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-secondary)', fontWeight: 700 }}>
                💡 AI Productivity Coach
              </span>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-primary)', marginTop: '0.25rem', lineHeight: 1.5 }}>
                {aiSummary?.advice}
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            <ShieldCheck size={14} color="#10b981" />
            <span>Direct on-device & semantic synthesis. No third-party key billing or data sharing.</span>
          </div>
        </div>

        {/* Category Breakdown Card */}
        <div className="analytics-card">
          <h3>Category Distribution</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {Object.entries(categories).map(([cat, count]) => {
              const pct = Math.round((count / total) * 100);
              return (
                <div key={cat} style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
                    <span style={{ fontWeight: 600 }}>{cat}</span>
                    <span style={{ color: 'var(--text-secondary)' }}>{count} ({pct}%)</span>
                  </div>
                  <div style={{ height: '6px', background: 'rgba(255, 255, 255, 0.08)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${pct}%`, background: 'var(--accent-gradient)' }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
