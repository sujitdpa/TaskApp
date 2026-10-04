import React from 'react';
import TaskCard from '../TaskCard';
import { Flame, Calendar, Users, Minimize2 } from 'lucide-react';

const QUADRANTS = [
  {
    id: 'urgent',
    title: 'Q1: Urgent & Important',
    action: 'DO FIRST',
    description: 'Crises, hard deadlines & critical bottlenecks',
    icon: Flame,
    className: 'quadrant-q1',
    badgeColor: 'var(--priority-urgent)'
  },
  {
    id: 'high',
    title: 'Q2: Important, Not Urgent',
    action: 'SCHEDULE',
    description: 'Deep work, strategic goals & skill growth',
    icon: Calendar,
    className: 'quadrant-q2',
    badgeColor: 'var(--priority-high)'
  },
  {
    id: 'medium',
    title: 'Q3: Urgent, Not Important',
    action: 'DELEGATE / BATCH',
    description: 'Interruptions, quick queries & admin tasks',
    icon: Users,
    className: 'quadrant-q3',
    badgeColor: 'var(--priority-medium)'
  },
  {
    id: 'low',
    title: 'Q4: Neither Urgent Nor Important',
    action: 'ELIMINATE / LEISURE',
    description: 'Low-impact distractions or minor backlogs',
    icon: Minimize2,
    className: 'quadrant-q4',
    badgeColor: 'var(--priority-low)'
  }
];

export default function MatrixView({ 
  tasks, 
  onToggleComplete, 
  onDelete, 
  onEdit, 
  onDecomposeAI, 
  onToggleSubtask 
}) {
  return (
    <div className="matrix-grid">
      {QUADRANTS.map(q => {
        const qTasks = tasks.filter(t => (t.priority || 'medium') === q.id && t.status !== 'completed');
        const IconComponent = q.icon;

        return (
          <div key={q.id} className={`matrix-quadrant ${q.className}`}>
            <div className="quadrant-header">
              <div className="quadrant-title-group">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.2rem' }}>
                  <IconComponent size={17} color={q.badgeColor} />
                  <h3>{q.title}</h3>
                </div>
                <div className="quadrant-desc">{q.description}</div>
              </div>

              <span style={{
                fontSize: '0.72rem',
                fontWeight: 700,
                padding: '0.2rem 0.55rem',
                borderRadius: 'var(--radius-full)',
                background: 'var(--bg-tertiary)',
                color: q.badgeColor,
                border: '1px solid var(--border-subtle)'
              }}>
                {q.action} ({qTasks.length})
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', flex: 1 }}>
              {qTasks.map(task => (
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

              {qTasks.length === 0 && (
                <div style={{
                  padding: '3rem 1rem',
                  textAlign: 'center',
                  color: 'var(--text-muted)',
                  fontSize: '0.82rem',
                  border: '1px dashed var(--border-subtle)',
                  borderRadius: 'var(--radius-lg)'
                }}>
                  No pending tasks in this quadrant
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
