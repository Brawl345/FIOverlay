const EXTENSION_BY_MIME: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/gif': 'gif',
  'image/webp': 'webp',
  'image/avif': 'avif',
  'image/jxl': 'jxl',
  'image/heic': 'heic',
  'image/heif': 'heif',
  'image/bmp': 'bmp',
  'image/svg+xml': 'svg',
  'image/tiff': 'tiff',
  'application/pdf': 'pdf',
  'application/zip': 'zip',
  'application/json': 'json',
  'text/plain': 'txt',
  'text/csv': 'csv',
  'video/mp4': 'mp4',
  'audio/mpeg': 'mp3',
};

export function extensionForMime(mime: string): string {
  return EXTENSION_BY_MIME[mime.toLowerCase()] ?? 'bin';
}

export function generatedName(mime: string, prefix = 'pasted'): string {
  const stamp = new Date()
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\..+$/, '');
  return `${prefix}-${stamp}.${extensionForMime(mime)}`;
}

function acceptTokens(accept: string): string[] {
  return accept
    .split(',')
    .map((token) => token.trim().toLowerCase())
    .filter(
      (token) =>
        (token.startsWith('.') && token.length > 1) ||
        /^[^/\s]+\/[^/\s]+$/.test(token),
    );
}

/**
 * Mirrors the browser's own `accept` matching: a comma separated list of
 * extensions (`.png`), exact MIME types and wildcard groups (`image/*`).
 * Invalid tokens like `*` are ignored.
 */
export function matchesAccept(
  file: { name: string; type: string },
  accept: string,
): boolean {
  const tokens = acceptTokens(accept);
  if (tokens.length === 0) return true;

  const name = file.name.toLowerCase();
  // `image/svg+xml; charset=utf-8` has to match a plain `image/svg+xml` token.
  const type = (file.type.split(';')[0] ?? '').trim().toLowerCase();
  return tokens.some((token) => {
    if (token.startsWith('.')) return name.endsWith(token);
    if (token === '*/*') return true;
    if (token.endsWith('/*')) return type.startsWith(token.slice(0, -1));
    return type === token;
  });
}

const LABEL_ALIASES: Record<string, string> = {
  JPEG: 'JPG',
  'SVG+XML': 'SVG',
  'X-ICON': 'ICO',
  'VND.MICROSOFT.ICON': 'ICO',
};

/**
 * Short, deduplicated labels for an `accept` list: `image/*` stays a group
 * (`image/*`), `image/jpeg`, `.jpg` and `.jpeg` all become `JPG`.
 */
export function acceptLabels(accept: string): string[] {
  const labels = acceptTokens(accept)
    .filter((token) => token !== '*/*')
    .map((token) => {
      if (token.endsWith('/*')) return token;
      const raw = (
        token.startsWith('.') ? token.slice(1) : (token.split('/')[1] ?? token)
      ).toUpperCase();
      return LABEL_ALIASES[raw] ?? raw;
    });
  return [...new Set(labels)];
}

export function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const units = ['KB', 'MB', 'GB'];
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit++;
  }
  return `${value.toFixed(value < 10 ? 1 : 0)} ${units[unit]}`;
}

export function dataUrlToBlob(dataUrl: string): Blob {
  const match = /^data:([^;,]*)(;base64)?,([\s\S]*)$/.exec(dataUrl);
  if (!match) throw new Error('invalid data url');
  const mime = match[1] || 'application/octet-stream';
  const body = match[3] ?? '';
  if (!match[2]) {
    return new Blob([decodeURIComponent(body)], { type: mime });
  }
  const binary = atob(body);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

/** First `<img src>` of a clipboard `text/html` payload, if any. */
export function imageUrlFromHtml(html: string): string | null {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const src = doc.querySelector('img')?.getAttribute('src')?.trim();
  if (!src) return null;
  if (/^(https?|data):/i.test(src)) return src;
  return null;
}

export function isDownloadableUrl(text: string): boolean {
  return /^(https?|data):/i.test(text.trim());
}

/** The clipboard text when it is nothing but one loadable link. */
export function linkFromText(text: string): string | null {
  const value = text.trim();
  if (!value || /\s/.test(value) || !isDownloadableUrl(value)) return null;
  return value;
}

/** Splits `photo.png` into `['photo', '.png']`; a name without one keeps `''`. */
export function splitFileName(name: string): [stem: string, extension: string] {
  const dot = name.lastIndexOf('.');
  if (dot <= 0 || dot === name.length - 1) return [name, ''];
  return [name.slice(0, dot), name.slice(dot)];
}

/** Control characters and bidi overrides, which can make `gpj.exe` read as a JPEG. */
const INVISIBLE = /[\p{Cc}\p{Bidi_Control}]/gu;

export function sanitizeFileName(name: string): string {
  return name
    .replace(INVISIBLE, '')
    .replace(/[\\/:*?"<>|]/g, '_')
    .replace(/^[.\s]+/, '')
    .trim()
    .slice(0, 200);
}
