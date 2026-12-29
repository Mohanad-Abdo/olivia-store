import { app, ensureDbConnected } from '../server/dist/index.js';

export default async function handler(req, res) {
  const parsed = new URL(req.url || '/', 'http://localhost');
  const rewrittenPath = parsed.searchParams.get('__olivia_path');
  if (rewrittenPath !== null) {
    parsed.searchParams.delete('__olivia_path');
    const qs = parsed.searchParams.toString();
    req.url = `/api/${rewrittenPath.replace(/^\/+/, '')}${qs ? `?${qs}` : ''}`;
  }
  await ensureDbConnected().catch(() => {});
  return app(req, res);
}
