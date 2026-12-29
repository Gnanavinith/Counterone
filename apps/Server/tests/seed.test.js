import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { validateSeedDataset } from '../src/database/seeds/seed.validate.js';
import { SeedRegistry } from '../src/database/seeds/seed.helpers.js';

describe('Connected Database JSON Seeding', () => {
  it('validates the entire JSON dataset, references, payments, and stock reconciliation', () => {
    const result = validateSeedDataset();
    assert.equal(result.valid, true, `Validation errors: ${result.errors.join(', ')}`);
    assert.equal(result.counts.businesses, 1);
    assert.equal(result.counts.branches, 2);
    assert.equal(result.counts.users, 4);
    assert.equal(result.counts.products, 6);
    assert.equal(result.counts.variants, 9);
    assert.equal(result.counts.invoices, 3);
    assert.equal(result.counts.payments, 2);
  });

  it('resolves deterministic seedKeys and rejects duplicates or missing keys', () => {
    const reg = new SeedRegistry();
    const id = reg.createObjectId();
    reg.set('business_main', id);
    assert.equal(reg.get('business_main'), id);
    assert.throws(() => reg.set('business_main', id), /Duplicate seedKey/);
    assert.throws(() => reg.get('missing_key'), /Unresolved seedKey/);
  });
});
