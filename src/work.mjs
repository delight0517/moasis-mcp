// Drafts for replies, mail and site edits. Secom shows them for approval; nothing is sent from here.
import fs from 'node:fs';
import path from 'node:path';
import { catalogPath } from './catalog.mjs';

export const KINDS = ['reply', 'mail', 'site'];

export function addWork({ id, kind, app, target, subject = '', text }) {
  if (!KINDS.includes(kind)) throw new Error(`kind must be one of ${KINDS.join(', ')}`);
  if (!id || !target || !text) throw new Error('id, target and text are required.');
  const file = path.join(path.dirname(catalogPath()), 'work_inbox.json');
  const items = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')).items : [];
  if (!Array.isArray(items)) throw new Error(`Invalid work inbox: ${file}`);
  const next = [...items.filter((item) => item.id !== id), { id, kind, app, target, subject, text }];
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(`${file}.tmp`, JSON.stringify({ items: next }, null, 2), 'utf8');
  fs.renameSync(`${file}.tmp`, file);
  return { file, count: next.length };
}
