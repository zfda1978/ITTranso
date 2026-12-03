import express from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  createAsset,
  createAutomation,
  createChange,
  createIncident,
  deleteAsset,
  deleteChange,
  deleteIncident,
  evaluateAutomations,
  getSnapshot,
  resetSnapshot,
  updateAsset,
  updateAutomation,
  updateChange,
  updateIncident,
} from './server/store.ts';

async function startServer() {
  const app = express();
  const port = 3000;

  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/itsm/base', (_req, res) => {
    res.json(getSnapshot());
  });

  app.post('/api/itsm/reset', (_req, res) => {
    res.json(resetSnapshot());
  });

  app.post('/api/itsm/incidents', (req, res) => {
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    if (!title) {
      res.status(400).json({ error: 'Incident title is required.' });
      return;
    }
    const result = createIncident(req.body);
    res.status(201).json({
      incident: result.incident,
      automation: result.automation,
      snapshot: getSnapshot(),
    });
  });

  app.patch('/api/itsm/incidents/:id', (req, res) => {
    const updated = updateIncident(req.params.id, req.body || {});
    if (!updated) {
      res.status(404).json({ error: 'Incident not found.' });
      return;
    }
    res.json({ incident: updated, snapshot: getSnapshot() });
  });

  app.delete('/api/itsm/incidents/:id', (req, res) => {
    const deleted = deleteIncident(req.params.id);
    if (!deleted) {
      res.status(404).json({ error: 'Incident not found.' });
      return;
    }
    res.json({ ok: true, snapshot: getSnapshot() });
  });

  app.post('/api/itsm/assets', (req, res) => {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    if (!name) {
      res.status(400).json({ error: 'Asset name is required.' });
      return;
    }
    const asset = createAsset(req.body);
    res.status(201).json({ asset, snapshot: getSnapshot() });
  });

  app.patch('/api/itsm/assets/:id', (req, res) => {
    const updated = updateAsset(req.params.id, req.body || {});
    if (!updated) {
      res.status(404).json({ error: 'Asset not found.' });
      return;
    }
    res.json({ asset: updated, snapshot: getSnapshot() });
  });

  app.delete('/api/itsm/assets/:id', (req, res) => {
    const deleted = deleteAsset(req.params.id);
    if (!deleted) {
      res.status(404).json({ error: 'Asset not found.' });
      return;
    }
    res.json({ ok: true, snapshot: getSnapshot() });
  });

  app.post('/api/itsm/changes', (req, res) => {
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    if (!title) {
      res.status(400).json({ error: 'Change title is required.' });
      return;
    }
    const change = createChange(req.body);
    res.status(201).json({ change, snapshot: getSnapshot() });
  });

  app.patch('/api/itsm/changes/:id', (req, res) => {
    const updated = updateChange(req.params.id, req.body || {});
    if (!updated) {
      res.status(404).json({ error: 'Change request not found.' });
      return;
    }
    res.json({ change: updated, snapshot: getSnapshot() });
  });

  app.delete('/api/itsm/changes/:id', (req, res) => {
    const deleted = deleteChange(req.params.id);
    if (!deleted) {
      res.status(404).json({ error: 'Change request not found.' });
      return;
    }
    res.json({ ok: true, snapshot: getSnapshot() });
  });

  app.post('/api/itsm/automations', (req, res) => {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    if (!name) {
      res.status(400).json({ error: 'Rule name is required.' });
      return;
    }
    const rule = createAutomation(req.body);
    res.status(201).json({ rule, snapshot: getSnapshot() });
  });

  app.patch('/api/itsm/automations/:id', (req, res) => {
    const updated = updateAutomation(req.params.id, req.body || {});
    if (!updated) {
      res.status(404).json({ error: 'Automation rule not found.' });
      return;
    }
    res.json({ rule: updated, snapshot: getSnapshot() });
  });

  app.post('/api/itsm/automations/run', (_req, res) => {
    const summary = evaluateAutomations();
    res.json({ summary, snapshot: getSnapshot() });
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (isProd && fs.existsSync(path.resolve(process.cwd(), 'dist'))) {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`SeaTable ITSM server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
