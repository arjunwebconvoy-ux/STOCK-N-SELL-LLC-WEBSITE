export function saveStaticFallbackSubmission(bucket: string, payload: unknown): number {
  const id = Math.floor(1000 + Math.random() * 9000);
  try {
    const key = `stocknsell_${bucket}`;
    const existing = JSON.parse(localStorage.getItem(key) || '[]');
    existing.push({ id, ...(payload as Record<string, unknown>), savedAt: new Date().toISOString() });
    localStorage.setItem(key, JSON.stringify(existing));
  } catch {
    // Ignore storage quota errors in private browsing
  }
  return id;
}

export function isStaticHostResponse(res: Response): boolean {
  const contentType = res.headers.get('content-type') || '';
  return res.status === 404 || res.status === 405 || !contentType.includes('application/json');
}

export function isLocalFileProtocol(): boolean {
  return typeof window !== 'undefined' && window.location.protocol === 'file:';
}

export function resolveAssetSrc(src: string): string {
  if (!src || typeof window === 'undefined') return src;
  const embedded = (window as unknown as { __STOCKNSELL_ASSETS__?: Record<string, string> })
    .__STOCKNSELL_ASSETS__;
  return embedded?.[src] ?? src;
}

export const DEFAULT_WHATSAPP_NUMBER = '+18005550194';

export function buildWhatsAppUrl(whatsappNumber?: string, message?: string): string {
  const digits =
    (whatsappNumber || DEFAULT_WHATSAPP_NUMBER).replace(/[^0-9]/g, '') || '18005550194';
  if (!message?.trim()) {
    return `https://wa.me/${digits}`;
  }
  return `https://wa.me/${digits}?text=${encodeURIComponent(message.trim())}`;
}

export function openWhatsAppUrl(url: string): void {
  if (typeof document === 'undefined') return;
  const link = document.createElement('a');
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  document.body.appendChild(link);
  link.click();
  link.remove();
}
