import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DATA_DIR = path.join(__dirname, 'data');

export function loadSeedJson(filename) {
  const filePath = path.join(DATA_DIR, filename);
  const raw = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(raw);
}

/**
 * Deterministic ObjectId registry mapping seedKey -> mongoose.Types.ObjectId
 */
export class SeedRegistry {
  constructor() {
    this.map = new Map();
  }

  set(seedKey, objectId) {
    if (this.map.has(seedKey)) {
      throw new Error(`Duplicate seedKey in registry: ${seedKey}`);
    }
    this.map.set(seedKey, objectId);
  }

  get(seedKey) {
    const id = this.map.get(seedKey);
    if (!id) {
      throw new Error(`Unresolved seedKey reference: ${seedKey}`);
    }
    return id;
  }

  has(seedKey) {
    return this.map.has(seedKey);
  }

  createObjectId() {
    return new mongoose.Types.ObjectId();
  }
}
