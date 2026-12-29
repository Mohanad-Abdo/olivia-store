import { app, ensureDbConnected } from '../server/dist/index.js';

export default async function handler(req, res) {
  await ensureDbConnected().catch(() => {});
  return app(req, res);
}
