import React from 'react';
import TaskCard from '../TaskCard';
import { Plus, CircleDot, PlayCircle, Clock, CheckCircle } from 'lucide-react';

const COLUMNS = [
  { id: 'todo', title: 'To Do', icon: CircleDot, color: '#94a3b8' },
  { id: 'in_progress', title: 'In Progress', icon: PlayCircle, color: '#06b6d4' },
  { id: 'review', title: 'Review', icon: Clock, color: '#f59e0b' },
  { id: 'completed', title: 'Completed', icon: CheckCircle, color: '#10b981' }
];

export default function KanbanView({ 
  tasks, 
  onToggleComplete, 
  onDelete, 
  onEdit, 
  onDecomposeAI, 
  onToggleSubtask,
  onUpdateStatus,
  onOpenNewTaskModal
}) {
  return (
    <div className="kanban-board">
      {COLUMNS.map(col => {
        const colTasks = tasks.filter(t => (t.status || 'todo') === col.id);
        const IconComponent = col.icon;

        return (
          <div key={col.id} className="kanban-column" id={`kanban-col-${col.id}`}>
            <div className="kanban-column-header">
              <div className="kanban-col-title">
                <IconComponent size={16} color={col.color} />
                <span>{col.title}</span>
              </div>
              <span className="kanban-col-count">{colTasks.length}</span>
            </div>

            <div className="kanban-card-list">
              {colTasks.map(task => (
                <div key={task.id} style={{ position: 'relative' }}>
                  <TaskCard 
                    task={task}
                    onToggleComplete={onToggleComplete}
                    onDelete={onDelete}
                    onEdit={onEdit}
                    onDecomposeAI={onDecomposeAI}
                    onToggleSubtask={onToggleSubtask}
                  />

                  {/* Status shift quick pills */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    marginTop: '4px',
                    padding: '0 4px',
                    justifyContent: 'flex-end'
                  }}>
                    {col.id !== 'todo' && (
                      <button
                        className="filter-chip"
                        style={{ fontSize: '0.68rem', padding: '0.1rem 0.4rem' }}
                        onClick={() => {
                          const prev = col.id === 'completed' ? 'review' : (col.id === 'review' ? 'in_progress' : 'todo');
                          onUpdateStatus(task.id, prev);
                        }}
                        title="Move to previous stage"
                      >
                        ← Move back
                      </button>
                    )}
                    {col.id !== 'completed' && (
                      <button
                        className="filter-chip"
                        style={{ fontSize: '0.68rem', padding: '0.1rem 0.4rem' }}
                        onClick={() => {
                          const next = col.id === 'todo' ? 'in_progress' : (col.id === 'in_progress' ? 'review' : 'completed');
                          onUpdateStatus(task.id, next);
                        }}
                        title="Move to next stage"
                      >
                        Advance →
                      </button>
                    )}
                  </div>
                </div>
              ))}

              {colTasks.length === 0 && (
                <div style={{
                  padding: '2rem 1rem',
                  textAlign: 'center',
                  color: 'var(--text-muted)',
                  fontSize: '0.8rem',
                  border: '1px dashed var(--border-subtle)',
                  borderRadius: 'var(--radius-lg)'
                }}>
                  No tasks in this lane
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
