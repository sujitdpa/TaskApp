import React, { useState, useEffect } from 'react';
import { X, Download, Copy, Check, QrCode, Share2 } from 'lucide-react';
import { generateQRCodeDataURL, formatCanonicalTaskForQR, formatIdeaForQR } from '../services/qrService.js';

export default function QRGeneratorModal({ 
  isOpen, 
  onClose, 
  item, // either a task or an idea
  type = 'task', // 'task' | 'idea'
  showToast 
}) {
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isOpen || !item) return;

    setIsLoading(true);
    let payload = '';

    if (type === 'task') {
      payload = formatCanonicalTaskForQR(item);
    } else {
      payload = formatIdeaForQR(item);
    }

    generateQRCodeDataURL(payload, { width: 340 })
      .then(url => {
        setQrDataUrl(url);
        setIsLoading(false);
      })
      .catch(err => {
        console.error('QR Gen error:', err);
        setIsLoading(false);
      });
  }, [isOpen, item, type]);

  if (!isOpen || !item) return null;

  const handleCopy = () => {
    const raw = type === 'task' ? formatCanonicalTaskForQR(item) : formatIdeaForQR(item);
    navigator.clipboard?.writeText(raw);
    setCopied(true);
    if (showToast) showToast('QR payload copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = `qr-${type}-${item.id || 'canonical'}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    if (showToast) showToast('QR Code image downloaded');
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card qr-gen-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'rgba(255, 255, 255, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <QrCode size={16} />
            </div>
            <div>
              <h2 className="modal-title" style={{ fontSize: '1.05rem', margin: 0 }}>
                {type === 'task' ? 'Canonical Task QR' : 'Ideation Hub QR'}
              </h2>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Scan on mobile or device to ingest into workflow</div>
            </div>
          </div>
          <button className="icon-btn" onClick={onClose} title="Close">
            <X size={16} />
          </button>
        </div>

        <div className="qr-gen-body">
          <div className="qr-code-frame">
            {isLoading ? (
              <div style={{ width: 240, height: 240, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                Generating QR...
              </div>
            ) : qrDataUrl ? (
              <img src={qrDataUrl} alt="QR Code" className="qr-image" />
            ) : (
              <div style={{ color: 'var(--text-muted)' }}>Failed to generate QR</div>
            )}
          </div>

          <div className="qr-item-info">
            <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{item.title}</div>
            {item.delegate && (
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                <span>Delegate:</span>
                <span className="delegate-badge-sm">
                  <span>{item.delegate.avatar || '⚡'}</span>
                  <span>{item.delegate.name}</span>
                </span>
              </div>
            )}
          </div>

          <div className="qr-actions-row">
            <button className="btn-secondary" onClick={handleCopy}>
              {copied ? <Check size={14} color="#10b981" /> : <Copy size={14} />}
              <span>{copied ? 'Copied Payload' : 'Copy Payload'}</span>
            </button>
            <button className="btn-primary" onClick={handleDownload} disabled={!qrDataUrl}>
              <Download size={14} />
              <span>Download PNG</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
