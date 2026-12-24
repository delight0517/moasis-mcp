#!/usr/bin/env node
// node scripts/promo.mjs  ->  writes promo_drafts.json next to the catalog (read by Secom).
import fs from 'node:fs';
import path from 'node:path';
import { catalogPath, loadCatalog } from '../src/catalog.mjs';
import { promoDrafts } from '../src/promo.mjs';

const drafts = promoDrafts(loadCatalog());
const file = path.join(path.dirname(catalogPath()), 'promo_drafts.json');
fs.mkdirSync(path.dirname(file), { recursive: true });
fs.writeFileSync(file, JSON.stringify({ updatedAt: new Date().toISOString(), drafts }, null, 2), 'utf8');
console.log(`${drafts.length} drafts -> ${file}`);
