import React, { useState } from 'react';
import { X, Check, ShieldCheck, UserPlus, Sparkles, Award } from 'lucide-react';
import { ECOSYSTEM_DELEGATES } from '../services/delegates.js';

export default function DelegateModal({
  isOpen,
  onClose,
  targetItem, // idea or task
  currentDelegate,
  onSelectDelegate,
  showToast
}) {
  const [selectedId, setSelectedId] = useState(() => currentDelegate?.id || 'del-guest');

  if (!isOpen) return null;

  const handleConfirm = () => {
    const delegate = ECOSYSTEM_DELEGATES.find(d => d.id === selectedId) || ECOSYSTEM_DELEGATES[0];
    if (onSelectDelegate) {
      onSelectDelegate(delegate);
    }
    if (showToast) {
      showToast(`Assigned to ${delegate.name} (${delegate.role})`);
    }
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card delegate-modal-card" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <div>
            <h2 className="modal-title" style={{ fontSize: '1.05rem', margin: 0 }}>
              Ecosystem of Shared Responsibilities
            </h2>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
              Assign or claim responsibility for: "{targetItem?.title?.slice(0, 42)}..."
            </div>
          </div>
          <button className="icon-btn" onClick={onClose} title="Close">
            <X size={16} />
          </button>
        </div>

        {/* Delegates List */}
        <div className="delegates-list">
          {ECOSYSTEM_DELEGATES.map(del => {
            const isSelected = del.id === selectedId;
            return (
              <div 
                key={del.id}
                className={`delegate-card ${isSelected ? 'selected' : ''}`}
                onClick={() => setSelectedId(del.id)}
              >
                <div className="delegate-avatar-circle">
                  <span>{del.avatar}</span>
                </div>

                <div className="delegate-details">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ fontWeight: 600, fontSize: '0.88rem' }}>{del.name}</span>
                    <span className="delegate-badge-pill">{del.badge}</span>
                  </div>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: '1px' }}>
                    {del.role}
                  </div>
                  <div className="delegate-skills-row">
                    {del.skills.map((skill, sIdx) => (
                      <span key={sIdx} className="skill-tag">{skill}</span>
                    ))}
                  </div>
                </div>

                <div className="delegate-select-radio">
                  {isSelected && <Check size={14} color="var(--accent-inverse)" strokeWidth={3} />}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="modal-footer" style={{ marginTop: '1rem', display: 'flex', gap: '8px' }}>
          <button className="btn-secondary" style={{ flex: 1 }} onClick={onClose}>
            Cancel
          </button>
          <button className="btn-primary" style={{ flex: 1.5 }} onClick={handleConfirm}>
            <ShieldCheck size={15} />
            <span>Confirm Delegate Assignment</span>
          </button>
        </div>
      </div>
    </div>
  );
}
