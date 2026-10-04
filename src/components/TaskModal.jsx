import React, { useState, useEffect } from 'react';
import { 
  X, 
  Sparkles, 
  Plus, 
  Trash2, 
  Clock, 
  Calendar, 
  Tag, 
  Flag, 
  CheckCircle2, 
  Circle,
  Loader2
} from 'lucide-react';
import { decomposeTaskWithAI, enhanceTaskDescriptionWithAI } from '../services/geminiService';

export default function TaskModal({ 
  isOpen, 
  onClose, 
  onSave, 
  editingTask 
}) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [status, setStatus] = useState('todo');
  const [category, setCategory] = useState('General');
  const [dueDate, setDueDate] = useState('');
  const [estimatedMinutes, setEstimatedMinutes] = useState(30);
  const [subtasks, setSubtasks] = useState([]);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');

  const [isEnhancingDesc, setIsEnhancingDesc] = useState(false);
  const [isDecomposing, setIsDecomposing] = useState(false);

  useEffect(() => {
    if (editingTask) {
      setTitle(editingTask.title || '');
      setDescription(editingTask.description || '');
      setPriority(editingTask.priority || 'medium');
      setStatus(editingTask.status || 'todo');
      setCategory(editingTask.category || 'General');
      setDueDate(editingTask.dueDate || '');
      setEstimatedMinutes(editingTask.estimatedMinutes || 30);
      setSubtasks(editingTask.subtasks ? [...editingTask.subtasks] : []);
    } else {
      setTitle('');
      setDescription('');
      setPriority('medium');
      setStatus('todo');
      setCategory('General');
      setDueDate(new Date(Date.now() + 86400000).toISOString().split('T')[0]);
      setEstimatedMinutes(30);
      setSubtasks([]);
    }
  }, [editingTask, isOpen]);

  if (!isOpen) return null;

  const handleAddSubtask = (e) => {
    e.preventDefault();
    if (!newSubtaskTitle.trim()) return;
    setSubtasks([
      ...subtasks,
      { id: `sub-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`, title: newSubtaskTitle.trim(), completed: false }
    ]);
    setNewSubtaskTitle('');
  };

  const handleRemoveSubtask = (id) => {
    setSubtasks(subtasks.filter(s => s.id !== id));
  };

  const handleToggleSubtask = (id) => {
    setSubtasks(subtasks.map(s => s.id === id ? { ...s, completed: !s.completed } : s));
  };

  const handleAIDecompose = async () => {
    if (!title.trim()) return;
    setIsDecomposing(true);
    try {
      const generated = await decomposeTaskWithAI({ title, description, category });
      setSubtasks(prev => [...prev, ...generated]);
    } catch (err) {
      console.error('Error decomposing task:', err);
    } finally {
      setIsDecomposing(false);
    }
  };

  const handleAIEnhanceDesc = async () => {
    if (!title.trim()) return;
    setIsEnhancingDesc(true);
    try {
      const enhanced = await enhanceTaskDescriptionWithAI({ title, description, category });
      setDescription(enhanced);
    } catch (err) {
      console.error('Error enhancing description:', err);
    } finally {
      setIsEnhancingDesc(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    onSave({
      id: editingTask ? editingTask.id : `task-${Date.now()}`,
      title: title.trim(),
      description: description.trim(),
      priority,
      status,
      category: category.trim() || 'General',
      dueDate,
      estimatedMinutes: Number(estimatedMinutes) || 0,
      subtasks,
      createdAt: editingTask ? editingTask.createdAt : new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      completedAt: status === 'completed' ? (editingTask?.completedAt || new Date().toISOString()) : null
    });
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-group">
            <h3>{editingTask ? 'Edit Task' : 'Create New Task'}</h3>
          </div>
          <button id="btn-close-task-modal" className="icon-action-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {/* Title */}
            <div className="form-group">
              <label className="form-label" htmlFor="task-modal-title">Task Title *</label>
              <input 
                id="task-modal-title"
                className="form-input"
                type="text" 
                placeholder="e.g. Design authentication modal system"
                value={title}
                onChange={e => setTitle(e.target.value)}
                autoFocus
                required
              />
            </div>

            {/* Description & AI Enhance button */}
            <div className="form-group">
              <div className="form-label">
                <span>Description & Notes</span>
                <button 
                  type="button"
                  id="btn-ai-enhance-desc"
                  className="ai-card-btn"
                  onClick={handleAIEnhanceDesc}
                  disabled={!title.trim() || isEnhancingDesc}
                  title="Generate structured acceptance criteria and details with free Gemini AI"
                >
                  {isEnhancingDesc ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
                  <span>{isEnhancingDesc ? 'Polishing...' : '✨ AI Polish'}</span>
                </button>
              </div>
              <textarea 
                id="task-modal-description"
                className="form-textarea"
                placeholder="Add context, specifications, or edge cases..."
                value={description}
                onChange={e => setDescription(e.target.value)}
                rows={4}
              />
            </div>

            {/* Priority & Status */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="task-modal-priority">
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Flag size={14} /> Priority
                  </span>
                </label>
                <select 
                  id="task-modal-priority"
                  className="form-select"
                  value={priority}
                  onChange={e => setPriority(e.target.value)}
                >
                  <option value="urgent">🔴 Urgent (Do First)</option>
                  <option value="high">🟠 High (Schedule)</option>
                  <option value="medium">🔵 Medium (Delegate / Normal)</option>
                  <option value="low">🟢 Low (Backlog / Quick Win)</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="task-modal-status">Status</label>
                <select 
                  id="task-modal-status"
                  className="form-select"
                  value={status}
                  onChange={e => setStatus(e.target.value)}
                >
                  <option value="todo">To Do</option>
                  <option value="in_progress">In Progress</option>
                  <option value="review">Review</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
            </div>

            {/* Category & Time / Due Date */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="task-modal-category">
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Tag size={14} /> Category
                  </span>
                </label>
                <input 
                  id="task-modal-category"
                  className="form-input"
                  type="text"
                  placeholder="e.g. Design, Dev"
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="task-modal-due-date">
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Calendar size={14} /> Due Date
                  </span>
                </label>
                <input 
                  id="task-modal-due-date"
                  className="form-input"
                  type="date"
                  value={dueDate}
                  onChange={e => setDueDate(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="task-modal-est-time">
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Clock size={14} /> Est. Minutes
                  </span>
                </label>
                <input 
                  id="task-modal-est-time"
                  className="form-input"
                  type="number"
                  min="5"
                  step="5"
                  value={estimatedMinutes}
                  onChange={e => setEstimatedMinutes(e.target.value)}
                />
              </div>
            </div>

            {/* Subtasks Section with AI Breakdown */}
            <div className="form-group">
              <div className="form-label">
                <span>Subtasks & Checklists ({subtasks.filter(s => s.completed).length}/{subtasks.length})</span>
                <button 
                  type="button"
                  id="btn-ai-generate-subtasks"
                  className="ai-card-btn"
                  onClick={handleAIDecompose}
                  disabled={!title.trim() || isDecomposing}
                  title="Generate 3-5 sequenced subtasks using free Gemini LLM"
                >
                  {isDecomposing ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
                  <span>{isDecomposing ? 'Decomposing...' : '✨ AI Subtasks'}</span>
                </button>
              </div>

              {/* Subtask items list */}
              {subtasks.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', marginBottom: '0.5rem' }}>
                  {subtasks.map(sub => (
                    <div 
                      key={sub.id} 
                      style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'space-between',
                        padding: '0.4rem 0.6rem',
                        background: 'rgba(255,255,255,0.03)',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--border-subtle)'
                      }}
                    >
                      <div 
                        style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', flex: 1 }}
                        onClick={() => handleToggleSubtask(sub.id)}
                      >
                        {sub.completed ? (
                          <CheckCircle2 size={15} color="var(--status-completed)" />
                        ) : (
                          <Circle size={15} color="var(--text-muted)" />
                        )}
                        <span style={{ 
                          fontSize: '0.85rem', 
                          textDecoration: sub.completed ? 'line-through' : 'none',
                          color: sub.completed ? 'var(--text-muted)' : 'var(--text-primary)' 
                        }}>
                          {sub.title}
                        </span>
                      </div>
                      <button 
                        type="button" 
                        className="icon-action-btn delete" 
                        onClick={() => handleRemoveSubtask(sub.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Add Subtask Input */}
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input 
                  id="task-modal-new-subtask-input"
                  className="form-input"
                  type="text"
                  placeholder="Add a subtask step..."
                  value={newSubtaskTitle}
                  onChange={e => setNewSubtaskTitle(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAddSubtask(e); }}}
                  style={{ flex: 1 }}
                />
                <button 
                  type="button"
                  id="btn-add-subtask"
                  className="btn-secondary"
                  onClick={handleAddSubtask}
                  style={{ padding: '0.5rem 0.85rem' }}
                >
                  <Plus size={16} />
                  <span>Add</span>
                </button>
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button 
              type="button" 
              id="btn-cancel-task-modal"
              className="btn-secondary" 
              onClick={onClose}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              id="btn-save-task"
              className="btn-primary"
            >
              {editingTask ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
