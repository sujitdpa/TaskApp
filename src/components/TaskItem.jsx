import React, { useState } from 'react';
import { Check, Trash2, Calendar, Sparkles, ChevronDown, ChevronUp, Loader2, QrCode } from 'lucide-react';
import confetti from 'canvas-confetti';
import { breakDownTask } from '../services/geminiService';

export default function TaskItem({ 
  task, 
  onToggleComplete, 
  onDelete, 
  onUpdateTask,
  onOpenQR,
  onOpenDelegate
}) {
  const [expanded, setExpanded] = useState(false);
  const [isBreakingDown, setIsBreakingDown] = useState(false);

  const steps = task.steps || [];
  const completedSteps = steps.filter(s => s.completed).length;

  const handleCheckboxClick = (e) => {
    e.stopPropagation();
    if (!task.completed) {
      confetti({
        particleCount: 25,
        spread: 45,
        origin: { y: 0.85 },
        colors: ['#000000', '#71717a', '#ffffff']
      });
    }
    onToggleComplete(task.id);
  };

  const handleBreakdown = async (e) => {
    e.stopPropagation();
    setIsBreakingDown(true);
    try {
      const generated = await breakDownTask(task.title);
      onUpdateTask({
        ...task,
        steps: [...steps, ...generated]
      });
      setExpanded(true);
    } finally {
      setIsBreakingDown(false);
    }
  };

  const handleToggleStep = (stepId, e) => {
    e.stopPropagation();
    const updated = steps.map(s => s.id === stepId ? { ...s, completed: !s.completed } : s);
    onUpdateTask({
      ...task,
      steps: updated
    });
  };

  // Format date simply
  let dateLabel = '';
  if (task.dueDate) {
    const today = new Date().toISOString().split('T')[0];
    const tmrw = new Date(Date.now() + 86400000).toISOString().split('T')[0];
    if (task.dueDate === today) dateLabel = 'Today';
    else if (task.dueDate === tmrw) dateLabel = 'Tomorrow';
    else dateLabel = task.dueDate;
  }

  return (
    <div className={`task-item ${task.completed ? 'completed' : ''}`}>
      <div className="task-main-row" onClick={() => setExpanded(!expanded)}>
        {/* Minimal Circular Checkbox */}
        <div 
          className={`checkbox ${task.completed ? 'checked' : ''}`}
          onClick={handleCheckboxClick}
          role="checkbox"
          aria-checked={task.completed}
        >
          {task.completed && <Check size={13} strokeWidth={3} />}
        </div>

        {/* Task Text & Meta */}
        <div className="task-content">
          <div className="task-title-text">{task.title}</div>
          {task.note && <div className="task-note-text">{task.note}</div>}

          {(dateLabel || steps.length > 0) && (
            <div className="task-meta-tag">
              {dateLabel && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                  <Calendar size={11} /> {dateLabel}
                </span>
              )}
              {steps.length > 0 && (
                <span>• {completedSteps}/{steps.length} steps</span>
              )}
            </div>
          )}
        </div>

        {/* Actions: QR Code & Delete */}
        <div className="task-actions" onClick={e => e.stopPropagation()}>
          {onOpenQR && (
            <button 
              className="icon-btn-card" 
              onClick={() => onOpenQR(task)}
              title="View & share QR code for this task"
            >
              <QrCode size={14} />
            </button>
          )}

          {onOpenDelegate && (
            <button 
              className="delegate-badge-xs" 
              onClick={() => onOpenDelegate(task)}
              title="Assign or view delegate"
            >
              <span>{task.delegate?.avatar || '⚡'}</span>
            </button>
          )}

          <button 
            className="delete-btn" 
            onClick={() => onDelete(task.id)}
            title="Delete task"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* Expanded Details / Sub-steps */}
      {expanded && (
        <div className="steps-container" onClick={e => e.stopPropagation()}>
          {steps.map(s => (
            <div 
              key={s.id} 
              className={`step-row ${s.completed ? 'done' : ''}`}
              onClick={(e) => handleToggleStep(s.id, e)}
            >
              <div className={`step-checkbox ${s.completed ? 'done' : ''}`}>
                {s.completed && <Check size={10} strokeWidth={3} />}
              </div>
              <span>{s.title}</span>
            </div>
          ))}

          {/* AI Step Breakdown Button */}
          {steps.length === 0 && (
            <button 
              className="step-breakdown-btn" 
              onClick={handleBreakdown}
              disabled={isBreakingDown}
            >
              {isBreakingDown ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
              <span>{isBreakingDown ? 'Thinking...' : 'Break into simple steps'}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
