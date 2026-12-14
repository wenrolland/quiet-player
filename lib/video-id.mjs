const ID = /^[a-zA-Z0-9_-]{11}$/;
const HOSTS = new Set(['youtube.com','www.youtube.com','m.youtube.com','music.youtube.com','youtube-nocookie.com','www.youtube-nocookie.com','skipcut.com','www.skipcut.com']);
export function videoId(input) {
  if (typeof input !== 'string' || input.length > 2048) throw new Error('Paste a YouTube video link or 11-character video ID.');
  const value = input.trim();
  if (ID.test(value)) return value;
  let u; try { u = new URL(value); } catch { throw new Error('This is not a valid video link.'); }
  if (!['https:', 'http:'].includes(u.protocol) || u.username || u.password || u.port) throw new Error('Use a standard YouTube link.');
  let id;
  if (['youtu.be','www.youtu.be'].includes(u.hostname)) id = u.pathname.split('/')[1];
  else if (HOSTS.has(u.hostname)) id = u.searchParams.get('v') || (/^\/(?:shorts|embed|live|watch)\/([^/]+)\/?$/.exec(u.pathname)?.[1]);
  if (!ID.test(id || '')) throw new Error('Use a YouTube video link, not a channel or playlist.');
  return id;
}
export function allowedMediaUrl(value) {
  try { const u = new URL(value); return u.protocol === 'https:' && !u.username && !u.password && !u.port && u.hostname.endsWith('.googlevideo.com'); } catch { return false; }
}
