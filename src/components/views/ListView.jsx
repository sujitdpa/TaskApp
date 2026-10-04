import React, { useState } from 'react';
import TaskCard from '../TaskCard';
import { CheckCircle2, ChevronDown, ChevronUp, Sparkles, Inbox } from 'lucide-react';

export default function ListView({ 
  tasks, 
  onToggleComplete, 
  onDelete, 
  onEdit, 
  onDecomposeAI, 
  onToggleSubtask,
  onOpenNewTaskModal
}) {
  const [showCompleted, setShowCompleted] = useState(true);

  const activeTasks = tasks.filter(t => t.status !== 'completed');
  const completedTasks = tasks.filter(t => t.status === 'completed');

  if (tasks.length === 0) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '5rem 1rem',
        textAlign: 'center',
        background: 'var(--bg-card)',
        borderRadius: 'var(--radius-xl)',
        border: '1px dashed var(--border-subtle)'
      }}>
        <div style={{
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          background: 'rgba(99, 102, 241, 0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--accent-primary)',
          marginBottom: '1rem'
        }}>
          <Inbox size={28} />
        </div>
        <h3 style={{ marginBottom: '0.4rem' }}>No tasks found</h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: '380px', marginBottom: '1.25rem' }}>
          Capture your next project milestone or use Natural Language Quick-Add above.
        </p>
        <button 
          id="btn-empty-create-task"
          className="btn-primary" 
          onClick={onOpenNewTaskModal}
        >
          Create First Task
        </button>
      </div>
    );
  }

  return (
    <div className="list-view">
      {/* Active Tasks Group */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {activeTasks.map(task => (
          <TaskCard 
            key={task.id}
            task={task}
            onToggleComplete={onToggleComplete}
            onDelete={onDelete}
            onEdit={onEdit}
            onDecomposeAI={onDecomposeAI}
            onToggleSubtask={onToggleSubtask}
          />
        ))}
      </div>

      {/* Completed Tasks Accordion */}
      {completedTasks.length > 0 && (
        <div style={{ marginTop: '1.5rem' }}>
          <div 
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'space-between',
              cursor: 'pointer',
              padding: '0.6rem 0.2rem',
              color: 'var(--text-secondary)',
              fontSize: '0.85rem',
              fontWeight: 600,
              userSelect: 'none'
            }}
            onClick={() => setShowCompleted(!showCompleted)}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <CheckCircle2 size={16} color="var(--status-completed)" />
              <span>Completed Tasks ({completedTasks.length})</span>
            </div>
            {showCompleted ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </div>

          {showCompleted && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.5rem' }}>
              {completedTasks.map(task => (
                <TaskCard 
                  key={task.id}
                  task={task}
                  onToggleComplete={onToggleComplete}
                  onDelete={onDelete}
                  onEdit={onEdit}
                  onDecomposeAI={onDecomposeAI}
                  onToggleSubtask={onToggleSubtask}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
