import { getDatabase } from '../client.js';

export async function runInitialMigration() {
  const db = await getDatabase();
  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      hsn_code TEXT,
      gst_rate_percent REAL DEFAULT 5,
      updated_at TEXT
    );

    CREATE TABLE IF NOT EXISTS variants (
      id TEXT PRIMARY KEY,
      product_id TEXT NOT NULL,
      sku TEXT NOT NULL,
      barcode TEXT,
      size TEXT NOT NULL,
      color TEXT NOT NULL,
      mrp_paise INTEGER NOT NULL,
      selling_price_paise INTEGER NOT NULL,
      stock_qty INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS customers (
      id TEXT PRIMARY KEY,
      client_uuid TEXT,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      loyalty_points INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS invoices (
      client_uuid TEXT PRIMARY KEY,
      invoice_number TEXT NOT NULL,
      branch_id TEXT NOT NULL,
      customer_id TEXT,
      grand_total_paise INTEGER NOT NULL,
      sync_status TEXT DEFAULT 'pending',
      issued_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS outbox (
      client_uuid TEXT PRIMARY KEY,
      entity TEXT NOT NULL,
      action TEXT NOT NULL,
      payload_json TEXT NOT NULL,
      status TEXT DEFAULT 'pending',
      retry_count INTEGER DEFAULT 0,
      last_error TEXT,
      created_at TEXT NOT NULL
    );
  `);
}
