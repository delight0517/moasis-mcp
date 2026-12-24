// Shared app/tech catalog. One JSON file read by Moasis, Secom and other agents.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const FIELDS = ['name', 'kind', 'status', 'visibility', 'summary', 'platforms', 'tech', 'reusable', 'repos', 'links', 'monetization', 'nextAction', 'priority', 'notes', 'verified', 'blockers', 'promo'];

export function catalogPath() {
  return process.env.MOASIS_CATALOG_PATH?.trim()
    || path.join(process.env.USERPROFILE || process.env.HOME || os.homedir(), '.moasis', 'app_catalog.json');
}

export function loadCatalog() {
  const file = catalogPath();
  if (!fs.existsSync(file)) return { schemaVersion: 1, updatedAt: null, apps: [] };
  // A broken file must fail loudly: returning an empty catalog would overwrite it on the next save.
  const data = JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
  if (!data || !Array.isArray(data.apps)) throw new Error(`Invalid catalog (no "apps" array): ${file}`);
  return data;
}

export function saveCatalog(catalog) {
  const file = catalogPath();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  catalog.updatedAt = new Date().toISOString();
  if (fs.existsSync(file)) fs.copyFileSync(file, `${file}.bak`);
  fs.writeFileSync(`${file}.tmp`, JSON.stringify(catalog, null, 2), 'utf8');
  fs.renameSync(`${file}.tmp`, file);
  return file;
}

export function listApps({ query, status, visibility } = {}) {
  const q = query?.trim().toLowerCase();
  return loadCatalog().apps.filter((a) =>
    (!status || a.status === status)
    && (!visibility || a.visibility === visibility)
    && (!q || JSON.stringify(a).toLowerCase().includes(q)));
}

export function upsertApp(id, patch) {
  const catalog = loadCatalog();
  let app = catalog.apps.find((a) => a.id === id);
  if (!app) {
    if (!patch.name) throw new Error(`New app "${id}" needs a name.`);
    app = { id, visibility: 'private' };
    catalog.apps.push(app);
  }
  for (const field of FIELDS) if (patch[field] !== undefined) app[field] = patch[field];
  // Results are a history (one row per day) so strategy can be compared over time.
  if (patch.metric) {
    const row = { date: new Date().toISOString().slice(0, 10), ...patch.metric };
    app.metrics = [...(app.metrics || []).filter((m) => m.date !== row.date), row].sort((a, b) => a.date.localeCompare(b.date));
  }
  app.updatedAt = new Date().toISOString();
  saveCatalog(catalog);
  return app;
}

export function overview(releases = []) {
  const { apps, updatedAt } = loadCatalog();
  const byStatus = {};
  const byTech = {};
  for (const a of apps) {
    byStatus[a.status || '확인 안 됨'] = (byStatus[a.status || '확인 안 됨'] || 0) + 1;
    for (const t of a.reusable || []) (byTech[t] ||= []).push(a.id);
  }
  return {
    path: catalogPath(),
    updatedAt,
    total: apps.length,
    byStatus,
    reusableTech: byTech,
    priority: apps.filter((a) => a.priority).sort((a, b) => a.priority - b.priority)
      .map(({ id, name, priority, nextAction }) => ({ id, name, priority, nextAction })),
    missingNextAction: apps.filter((a) => !a.nextAction).map((a) => a.id),
    blocked: apps.flatMap((a) => (a.blockers || []).map((b) => ({
      id: a.id, what: b.what, since: b.since,
      days: b.since ? Math.max(0, Math.floor((Date.now() - Date.parse(b.since)) / 86400000)) : null,
      nextAction: b.nextAction
    }))).sort((x, y) => (y.days ?? 0) - (x.days ?? 0)),
    latestMetrics: apps.filter((a) => a.metrics?.length).map((a) => ({ id: a.id, ...a.metrics.at(-1) })),
    releasesNotInCatalog: [...new Set(releases.map((r) => r.appId))].filter((id) => !apps.some((a) => a.id === id))
  };
}
