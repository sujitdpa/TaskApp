import QRCode from 'qrcode';
import jsQR from 'jsqr';

/**
 * Generate high-definition SVG or PNG Data URL QR code
 */
export async function generateQRCodeDataURL(payload, options = {}) {
  const content = typeof payload === 'string' ? payload : JSON.stringify(payload);
  try {
    return await QRCode.toDataURL(content, {
      errorCorrectionLevel: 'M',
      margin: 2,
      width: options.width || 320,
      color: {
        dark: options.darkColor || '#09090b',
        light: options.lightColor || '#ffffff'
      }
    });
  } catch (err) {
    console.error('Failed to generate QR code:', err);
    throw err;
  }
}

/**
 * Format a canonical task for QR payload
 */
export function formatCanonicalTaskForQR(task) {
  return JSON.stringify({
    type: 'canonical_task',
    version: '1.0',
    id: task.id,
    title: task.title,
    note: task.note || '',
    vertical: task.vertical || 'tasks',
    delegate: task.delegate || { name: 'Ecosystem', role: 'Assignee', avatar: '⚡' },
    priority: task.priority || 'medium',
    dueDate: task.dueDate || '',
    steps: task.steps || []
  });
}

/**
 * Format an Idea for QR payload
 */
export function formatIdeaForQR(idea) {
  return JSON.stringify({
    type: 'ideation_hub_idea',
    version: '1.0',
    id: idea.id,
    title: idea.title,
    problem: idea.problem || '',
    solution: idea.solution || '',
    category: idea.category || 'General',
    stage: idea.stage || 'ideation',
    upvotes: idea.upvotes || 1,
    delegate: idea.delegate || { name: 'Idea Proposer', role: 'Innovator', avatar: '💡' }
  });
}

/**
 * Parse any raw QR string into structured instructions or canonical data
 */
export function parseQRContent(rawString) {
  if (!rawString || typeof rawString !== 'string') return null;
  const trimmed = rawString.trim();

  // 1. Try parsing JSON
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed.type === 'canonical_task') {
        return {
          kind: 'canonical_task',
          data: parsed
        };
      }
      if (parsed.type === 'ideation_hub_idea') {
        return {
          kind: 'ideation_hub_idea',
          data: parsed
        };
      }
      if (parsed.type === 'delegate_assignment') {
        return {
          kind: 'delegate_assignment',
          data: parsed
        };
      }
      return {
        kind: 'generic_json',
        data: parsed
      };
    } catch (e) {
      // not JSON
    }
  }

  // 2. Check if URL containing parameters
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    try {
      const url = new URL(trimmed);
      const action = url.searchParams.get('action');
      const taskId = url.searchParams.get('taskId');
      const ideaId = url.searchParams.get('ideaId');
      const title = url.searchParams.get('title') || url.searchParams.get('t');
      return {
        kind: 'url_link',
        url: trimmed,
        action,
        taskId,
        ideaId,
        title
      };
    } catch (e) {}
  }

  // 3. Plain text instruction
  return {
    kind: 'text_instruction',
    text: trimmed
  };
}

/**
 * Decode QR Code from an uploaded Image File (PNG, JPG, WebP)
 */
export async function decodeQRCodeFromImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d', { willReadFrequently: true });
          canvas.width = img.naturalWidth || img.width;
          canvas.height = img.naturalHeight || img.height;
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const code = jsQR(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: 'attemptBoth'
          });

          if (code && code.data) {
            resolve({
              raw: code.data,
              parsed: parseQRContent(code.data)
            });
          } else {
            resolve(null);
          }
        } catch (err) {
          reject(err);
        }
      };
      img.onerror = () => reject(new Error('Failed to load image for QR decoding'));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

/**
 * Scan video element frame for QR code using BarcodeDetector API (fastest) with jsQR fallback
 */
export async function scanVideoFrame(videoElement, canvasElement) {
  if (!videoElement || videoElement.readyState < 2) return null;

  // 1. Try native BarcodeDetector API if available in browser
  if (typeof window !== 'undefined' && 'BarcodeDetector' in window) {
    try {
      const barcodeDetector = new window.BarcodeDetector({ formats: ['qr_code'] });
      const barcodes = await barcodeDetector.detect(videoElement);
      if (barcodes && barcodes.length > 0) {
        const raw = barcodes[0].rawValue;
        return {
          raw,
          parsed: parseQRContent(raw)
        };
      }
    } catch (e) {
      // fallback to jsQR below
    }
  }

  // 2. Pure JavaScript jsQR canvas fallback (works everywhere)
  try {
    const canvas = canvasElement || document.createElement('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const width = videoElement.videoWidth;
    const height = videoElement.videoHeight;
    if (width === 0 || height === 0) return null;

    canvas.width = width;
    canvas.height = height;
    ctx.drawImage(videoElement, 0, 0, width, height);

    const imageData = ctx.getImageData(0, 0, width, height);
    const code = jsQR(imageData.data, imageData.width, imageData.height, {
      inversionAttempts: 'dontInvert'
    });

    if (code && code.data) {
      return {
        raw: code.data,
        parsed: parseQRContent(code.data)
      };
    }
  } catch (err) {
    // console.warn('Frame scan err:', err);
  }

  return null;
}
