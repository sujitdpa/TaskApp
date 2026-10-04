import React, { useState } from 'react';
import { 
  Check, 
  Calendar, 
  Clock, 
  Trash2, 
  Edit3, 
  Sparkles, 
  ChevronDown, 
  ChevronUp, 
  CheckCircle2, 
  Circle,
  Loader2
} from 'lucide-react';
import confetti from 'canvas-confetti';

export default function TaskCard({ 
  task, 
  onToggleComplete, 
  onDelete, 
  onEdit, 
  onDecomposeAI, 
  onToggleSubtask 
}) {
  const [expanded, setExpanded] = useState(false);
  const [isDecomposing, setIsDecomposing] = useState(false);

  const isCompleted = task.status === 'completed';
  const subtasks = task.subtasks || [];
  const completedSubtasks = subtasks.filter(s => s.completed).length;
  const progressPercent = subtasks.length > 0 
    ? Math.round((completedSubtasks / subtasks.length) * 100) 
    : 0;

  const handleCheckboxClick = (e) => {
    e.stopPropagation();
    if (!isCompleted) {
      // Trigger subtle celebratory confetti
      confetti({
        particleCount: 35,
        spread: 55,
        origin: { y: 0.8 },
        colors: ['#00e599', '#6366f1', '#a855f7']
      });
    }
    onToggleComplete(task.id);
  };

  const handleAIDecompose = async (e) => {
    e.stopPropagation();
    setIsDecomposing(true);
    try {
      await onDecomposeAI(task);
      setExpanded(true);
    } finally {
      setIsDecomposing(false);
    }
  };

  // Due date status
  let isOverdue = false;
  let formattedDue = task.dueDate;
  if (task.dueDate) {
    const dueTime = new Date(task.dueDate).getTime();
    const todayTime = new Date().setHours(0, 0, 0, 0);
    if (dueTime < todayTime && !isCompleted) {
      isOverdue = true;
    }
  }

  return (
    <div 
      id={`task-card-${task.id}`}
      className={`task-card ${isCompleted ? 'completed' : ''}`}
      onClick={() => onEdit(task)}
    >
      <div className="task-card-header">
        <div 
          id={`task-check-${task.id}`}
          className="task-checkbox-container" 
          onClick={handleCheckboxClick}
          title={isCompleted ? 'Mark as incomplete' : 'Mark as complete'}
        >
          <div className={`custom-checkbox ${isCompleted ? 'checked' : ''}`}>
            {isCompleted && <Check size={14} strokeWidth={3} />}
          </div>
        </div>

        <div className="task-title-area">
          <div className="task-title">{task.title}</div>
          {task.description && (
            <div className="task-desc">{task.description}</div>
          )}
        </div>

        <div className="task-card-actions" onClick={e => e.stopPropagation()}>
          <button 
            id={`task-edit-btn-${task.id}`}
            className="icon-action-btn" 
            onClick={() => onEdit(task)}
            title="Edit task"
          >
            <Edit3 size={15} />
          </button>
          <button 
            id={`task-delete-btn-${task.id}`}
            className="icon-action-btn delete" 
            onClick={() => onDelete(task.id)}
            title="Delete task"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      {/* Subtasks Progress Bar & Toggle */}
      {subtasks.length > 0 && (
        <div className="subtasks-bar-container" onClick={e => e.stopPropagation()}>
          <div 
            className="subtasks-bar-label" 
            style={{ cursor: 'pointer' }}
            onClick={() => setExpanded(!expanded)}
          >
            <span>Subtasks ({completedSubtasks}/{subtasks.length})</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
              {progressPercent}%
              {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            </span>
          </div>
          <div className="subtasks-progress-track">
            <div 
              className="subtasks-progress-fill" 
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {/* Expandable Subtask checklist */}
          {expanded && (
            <div style={{ marginTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              {subtasks.map(sub => (
                <div 
                  key={sub.id}
                  id={`subtask-item-${sub.id}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    fontSize: '0.8rem',
                    color: sub.completed ? 'var(--text-muted)' : 'var(--text-primary)',
                    textDecoration: sub.completed ? 'line-through' : 'none',
                    cursor: 'pointer',
                    padding: '0.2rem 0'
                  }}
                  onClick={() => onToggleSubtask(task.id, sub.id)}
                >
                  {sub.completed ? (
                    <CheckCircle2 size={14} color="var(--status-completed)" />
                  ) : (
                    <Circle size={14} color="var(--text-muted)" />
                  )}
                  <span>{sub.title}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Footer Meta Row */}
      <div className="task-meta-row" onClick={e => e.stopPropagation()}>
        <div className="task-tags-group">
          {/* Priority Badge */}
          <span className={`badge-priority ${task.priority || 'medium'}`}>
            {task.priority || 'medium'}
          </span>

          {/* Category Pill */}
          {task.category && (
            <span className="badge-category">
              {task.category}
            </span>
          )}

          {/* AI Decompose Button (if few or no subtasks) */}
          {subtasks.length === 0 && (
            <button 
              id={`task-ai-breakdown-${task.id}`}
              className="ai-card-btn"
              onClick={handleAIDecompose}
              disabled={isDecomposing}
              title="Break down into actionable checklist using free Gemini AI"
            >
              {isDecomposing ? (
                <Loader2 size={12} className="animate-spin" />
              ) : (
                <Sparkles size={12} />
              )}
              <span>{isDecomposing ? 'Thinking...' : 'AI Breakdown'}</span>
            </button>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          {task.estimatedMinutes > 0 && (
            <div className="task-due-info" title="Estimated duration">
              <Clock size={13} />
              <span>{task.estimatedMinutes}m</span>
            </div>
          )}

          {task.dueDate && (
            <div className={`task-due-info ${isOverdue ? 'overdue' : ''}`} title="Due date">
              <Calendar size={13} />
              <span>{formattedDue}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
