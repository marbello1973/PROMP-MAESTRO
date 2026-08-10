import initSqlJs, { Database } from 'sql.js';
import { Product, Category, InventoryMovement, Order, OrderItem, Customer, SyncMetadata } from '../types';
import { getOrCreateDeviceId } from '../core/deviceId';

let dbInstance: Database | null = null;
const DB_STORAGE_KEY = 'prompt_maestro_sqlite_db_v1';

/**
 * Initializes sql.js database and loads stored binary buffer from IndexedDB/localStorage
 */
export async function initSQLite(): Promise<Database> {
  if (dbInstance) return dbInstance;

  try {
    let SQL;
    try {
      SQL = await initSqlJs({
        locateFile: (file) => `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.14.1/${file}`,
      });
    } catch (e1) {
      console.warn('CDN cdnjs failed for sql.js, trying jsdelivr fallback...', e1);
      SQL = await initSqlJs({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/sql.js@1.14.1/dist/${file}`,
      });
    }

    // Try loading saved database binary
    let savedData: Uint8Array | null = null;
    try {
      const b64 = localStorage.getItem(DB_STORAGE_KEY);
      if (b64) {
        const binaryString = atob(b64);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }
        savedData = bytes;
      }
    } catch (e) {
      console.warn('Could not read saved SQLite DB from storage:', e);
    }

    if (savedData) {
      dbInstance = new SQL.Database(savedData);
    } else {
      dbInstance = new SQL.Database();
    }

    // Run Migrations
    runMigrations(dbInstance);

    // Save initial state
    persistDatabase();

    return dbInstance;
  } catch (err) {
    console.error('Failed to initialize sql.js engine:', err);
    throw err;
  }
}

/**
 * Persists the SQLite binary database into localStorage / IndexedDB
 */
export function persistDatabase() {
  if (!dbInstance) return;
  try {
    const data = dbInstance.export();
    let binaryString = '';
    const bytes = new Uint8Array(data);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binaryString += String.fromCharCode(bytes[i]);
    }
    const b64 = btoa(binaryString);
    localStorage.setItem(DB_STORAGE_KEY, b64);
  } catch (err) {
    console.warn('Failed to persist SQLite database:', err);
  }
}

function runMigrations(db: Database) {
  // Products table
  db.run(`
    CREATE TABLE IF NOT EXISTS products (
        id TEXT PRIMARY KEY,
        sku TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL,
        description TEXT,
        category_id TEXT NOT NULL,
        price REAL NOT NULL,
        cost REAL NOT NULL,
        stock INTEGER NOT NULL,
        min_stock INTEGER NOT NULL,
        image_path TEXT,
        active INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
    CREATE INDEX IF NOT EXISTS idx_products_sku ON products(sku);
  `);

  // Categories table
  db.run(`
    CREATE TABLE IF NOT EXISTS categories (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT,
        image_path TEXT,
        active INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
    );
  `);

  // Inventory movements table
  db.run(`
    CREATE TABLE IF NOT EXISTS inventory_movements (
        id TEXT PRIMARY KEY,
        product_id TEXT NOT NULL,
        movement_type TEXT NOT NULL,
        quantity INTEGER NOT NULL,
        previous_stock INTEGER NOT NULL,
        new_stock INTEGER NOT NULL,
        reference TEXT,
        device_id TEXT NOT NULL,
        created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_movements_product ON inventory_movements(product_id);
    CREATE INDEX IF NOT EXISTS idx_movements_device ON inventory_movements(device_id);
  `);

  // Orders table
  db.run(`
    CREATE TABLE IF NOT EXISTS orders (
        id TEXT PRIMARY KEY,
        customer_id TEXT,
        status TEXT NOT NULL,
        service_type TEXT,
        table_number TEXT,
        delivery_address TEXT,
        subtotal REAL NOT NULL,
        discount REAL NOT NULL,
        total REAL NOT NULL,
        notes TEXT,
        device_id TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
  `);

  // Safe Column Migration Additions for existing databases
  try { db.run('ALTER TABLE orders ADD COLUMN service_type TEXT;'); } catch(e){}
  try { db.run('ALTER TABLE orders ADD COLUMN table_number TEXT;'); } catch(e){}
  try { db.run('ALTER TABLE orders ADD COLUMN delivery_address TEXT;'); } catch(e){}

  // Order items table
  db.run(`
    CREATE TABLE IF NOT EXISTS order_items (
        id TEXT PRIMARY KEY,
        order_id TEXT NOT NULL,
        product_id TEXT NOT NULL,
        quantity INTEGER NOT NULL,
        unit_price REAL NOT NULL,
        subtotal REAL NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
  `);

  // Customers table
  db.run(`
    CREATE TABLE IF NOT EXISTS customers (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        phone TEXT,
        email TEXT,
        address TEXT,
        notes TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
    );
  `);

  // Sync metadata table
  db.run(`
    CREATE TABLE IF NOT EXISTS sync_metadata (
        id TEXT PRIMARY KEY,
        device_id TEXT NOT NULL,
        last_sync TEXT,
        last_export TEXT,
        last_import TEXT,
        version TEXT NOT NULL
    );
  `);

  // Seed default categories and products if empty
  seedInitialDataIfEmpty(db);
}

function seedInitialDataIfEmpty(db: Database) {
  const catCountRes = db.exec('SELECT COUNT(*) FROM categories');
  const catCount = catCountRes[0]?.values[0][0] as number || 0;

  if (catCount === 0) {
    const now = new Date().toISOString();
    const deviceId = getOrCreateDeviceId();

    // Insert categories
    const categories: Category[] = [
      {
        id: 'cat-empanadas',
        name: 'Empanadas Gourmet',
        description: 'Empanadas crocantes preparadas artesanalmente con rellenos seleccionados',
        image_path: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=600&auto=format&fit=crop&q=80',
        active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: 'cat-deditos',
        name: 'Deditos de Queso',
        description: 'Tequeños y deditos con queso costeño horneado o listo para freír',
        image_path: 'https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?w=600&auto=format&fit=crop&q=80',
        active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: 'cat-combos',
        name: 'Combos Fiesta',
        description: 'Packs de 50, 100 y 200 unidades ideales para eventos y celebraciones',
        image_path: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600&auto=format&fit=crop&q=80',
        active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: 'cat-salsas',
        name: 'Salsas y Acompañantes',
        description: 'Salsas artesanales de ajo, tártara, suero costeño y pícante criollo',
        image_path: 'https://images.unsplash.com/photo-1588165171080-c89acfa5ee83?w=600&auto=format&fit=crop&q=80',
        active: true,
        created_at: now,
        updated_at: now,
      },
    ];

    for (const cat of categories) {
      db.run(
        `INSERT INTO categories (id, name, description, image_path, active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [cat.id, cat.name, cat.description, cat.image_path, cat.active ? 1 : 0, cat.created_at, cat.updated_at]
      );
    }

    // Insert products
    const products: Product[] = [
      {
        id: 'prod-emp-carne',
        sku: 'EMP-001',
        name: 'Empanadas de Carne Mechada (Pack 12u)',
        description: 'Masa crocante de maíz amarillo rellena de suave carne desmechada sazonada con ahogado tradicional.',
        category_id: 'cat-empanadas',
        price: 24000,
        cost: 11000,
        stock: 45,
        min_stock: 10,
        image_path: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=600&auto=format&fit=crop&q=80',
        active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: 'prod-emp-pollo',
        sku: 'EMP-002',
        name: 'Empanadas de Pollo con Champai (Pack 12u)',
        description: 'Pollo desmenuzado en salsa criolla ligera y vegetales frescos.',
        category_id: 'cat-empanadas',
        price: 22000,
        cost: 10000,
        stock: 30,
        min_stock: 10,
        image_path: 'https://images.unsplash.com/photo-1608039829572-78524f79c4c7?w=600&auto=format&fit=crop&q=80',
        active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: 'prod-ded-queso',
        sku: 'DED-001',
        name: 'Deditos de Queso Costeño (Pack 20u)',
        description: 'Fina masa hojaldrada rellena de queso costeño derretible de alta calidad.',
        category_id: 'cat-deditos',
        price: 28000,
        cost: 13000,
        stock: 50,
        min_stock: 15,
        image_path: 'https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?w=600&auto=format&fit=crop&q=80',
        active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: 'prod-combo-50',
        sku: 'CMB-050',
        name: 'Combo Fiesta 50 Unidades',
        description: 'Surtido variado: 25 Empanadas de Carne + 25 Deditos de Queso. Incluye 2 salsas a elección.',
        category_id: 'cat-combos',
        price: 85000,
        cost: 40000,
        stock: 20,
        min_stock: 5,
        image_path: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600&auto=format&fit=crop&q=80',
        active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: 'prod-combo-100',
        sku: 'CMB-100',
        name: 'Combo Celebración 100 Unidades',
        description: 'Surtido variado: 50 Empanadas + 50 Deditos de Queso + 4 Salsas artesanales.',
        category_id: 'cat-combos',
        price: 160000,
        cost: 75000,
        stock: 12,
        min_stock: 3,
        image_path: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=600&auto=format&fit=crop&q=80',
        active: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: 'prod-salsa-ajo',
        sku: 'SLS-001',
        name: 'Salsa Artesanal de Ajo & Hierbas (250ml)',
        description: 'Cremosa salsa de ajo asado con finas hierbas y toque cítrico.',
        category_id: 'cat-salsas',
        price: 9000,
        cost: 3500,
        stock: 60,
        min_stock: 20,
        image_path: 'https://images.unsplash.com/photo-1588165171080-c89acfa5ee83?w=600&auto=format&fit=crop&q=80',
        active: true,
        created_at: now,
        updated_at: now,
      },
    ];

    for (const p of products) {
      db.run(
        `INSERT INTO products (id, sku, name, description, category_id, price, cost, stock, min_stock, image_path, active, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [p.id, p.sku, p.name, p.description, p.category_id, p.price, p.cost, p.stock, p.min_stock, p.image_path, p.active ? 1 : 0, p.created_at, p.updated_at]
      );

      // Create initial stock movement ledger entry
      db.run(
        `INSERT INTO inventory_movements (id, product_id, movement_type, quantity, previous_stock, new_stock, reference, device_id, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [`mov-init-${p.id}`, p.id, 'INITIAL', p.stock, 0, p.stock, 'Inventario Inicial Semilla', deviceId, now]
      );
    }
  }
}

/* =========================================================================
   DATABASE QUERIES & HELPERS
   ========================================================================= */

export async function getAllCategories(): Promise<Category[]> {
  const db = await initSQLite();
  const res = db.exec('SELECT * FROM categories ORDER BY name ASC');
  if (!res[0]) return [];
  return res[0].values.map((val) => ({
    id: val[0] as string,
    name: val[1] as string,
    description: val[2] as string,
    image_path: val[3] as string,
    active: (val[4] as number) === 1,
    created_at: val[5] as string,
    updated_at: val[6] as string,
  }));
}

export async function getAllProducts(): Promise<Product[]> {
  const db = await initSQLite();
  const res = db.exec('SELECT * FROM products ORDER BY name ASC');
  if (!res[0]) return [];
  return res[0].values.map((val) => ({
    id: val[0] as string,
    sku: val[1] as string,
    name: val[2] as string,
    description: val[3] as string,
    category_id: val[4] as string,
    price: val[5] as number,
    cost: val[6] as number,
    stock: val[7] as number,
    min_stock: val[8] as number,
    image_path: val[9] as string,
    active: (val[10] as number) === 1,
    created_at: val[11] as string,
    updated_at: val[12] as string,
  }));
}

export async function getProductById(id: string): Promise<Product | null> {
  const db = await initSQLite();
  const stmt = db.prepare('SELECT * FROM products WHERE id = ?');
  stmt.bind([id]);
  if (stmt.step()) {
    const val = stmt.getAsObject();
    stmt.free();
    return {
      id: val.id as string,
      sku: val.sku as string,
      name: val.name as string,
      description: val.description as string,
      category_id: val.category_id as string,
      price: val.price as number,
      cost: val.cost as number,
      stock: val.stock as number,
      min_stock: val.min_stock as number,
      image_path: val.image_path as string,
      active: (val.active as number) === 1,
      created_at: val.created_at as string,
      updated_at: val.updated_at as string,
    };
  }
  stmt.free();
  return null;
}

export async function saveProduct(product: Product): Promise<void> {
  const db = await initSQLite();
  const existing = await getProductById(product.id);
  const now = new Date().toISOString();

  if (existing) {
    db.run(
      `UPDATE products SET sku=?, name=?, description=?, category_id=?, price=?, cost=?, stock=?, min_stock=?, image_path=?, active=?, updated_at=? WHERE id=?`,
      [product.sku, product.name, product.description, product.category_id, product.price, product.cost, product.stock, product.min_stock, product.image_path, product.active ? 1 : 0, now, product.id]
    );
  } else {
    db.run(
      `INSERT INTO products (id, sku, name, description, category_id, price, cost, stock, min_stock, image_path, active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [product.id, product.sku, product.name, product.description, product.category_id, product.price, product.cost, product.stock, product.min_stock, product.image_path, product.active ? 1 : 0, product.created_at || now, now]
    );
  }
  persistDatabase();
}

export async function deleteProduct(id: string): Promise<void> {
  const db = await initSQLite();
  db.run('DELETE FROM products WHERE id = ?', [id]);
  persistDatabase();
}

export async function saveCategory(category: Category): Promise<void> {
  const db = await initSQLite();
  const now = new Date().toISOString();
  db.run(
    `INSERT OR REPLACE INTO categories (id, name, description, image_path, active, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [category.id, category.name, category.description, category.image_path, category.active ? 1 : 0, category.created_at || now, now]
  );
  persistDatabase();
}

export async function getAllMovements(): Promise<InventoryMovement[]> {
  const db = await initSQLite();
  const sql = `
    SELECT m.*, p.name as product_name, p.sku as product_sku 
    FROM inventory_movements m 
    LEFT JOIN products p ON m.product_id = p.id 
    ORDER BY m.created_at DESC
  `;
  const res = db.exec(sql);
  if (!res[0]) return [];
  return res[0].values.map((val) => ({
    id: val[0] as string,
    product_id: val[1] as string,
    movement_type: val[2] as any,
    quantity: val[3] as number,
    previous_stock: val[4] as number,
    new_stock: val[5] as number,
    reference: val[6] as string,
    device_id: val[7] as string,
    created_at: val[8] as string,
    product_name: val[9] as string || 'Producto Desconocido',
    product_sku: val[10] as string || 'N/A',
  }));
}

export async function recordInventoryMovement(movement: InventoryMovement): Promise<void> {
  const db = await initSQLite();
  db.run(
    `INSERT INTO inventory_movements (id, product_id, movement_type, quantity, previous_stock, new_stock, reference, device_id, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [movement.id, movement.product_id, movement.movement_type, movement.quantity, movement.previous_stock, movement.new_stock, movement.reference, movement.device_id, movement.created_at]
  );

  // Update product stock
  db.run(`UPDATE products SET stock = ?, updated_at = ? WHERE id = ?`, [movement.new_stock, new Date().toISOString(), movement.product_id]);
  persistDatabase();
}

export async function getAllOrders(): Promise<Order[]> {
  const db = await initSQLite();
  const sql = `
    SELECT 
      o.id, o.customer_id, o.status, o.service_type, o.table_number, o.delivery_address,
      o.subtotal, o.discount, o.total, o.notes, o.device_id, o.created_at, o.updated_at,
      c.name as customer_name, c.phone as customer_phone
    FROM orders o
    LEFT JOIN customers c ON o.customer_id = c.id
    ORDER BY o.created_at DESC
  `;
  const res = db.exec(sql);
  if (!res[0]) return [];

  const orders: Order[] = [];
  for (const val of res[0].values) {
    const orderId = val[0] as string;
    // Get items for this order
    const itemsRes = db.exec(`
      SELECT oi.*, p.name as product_name 
      FROM order_items oi 
      LEFT JOIN products p ON oi.product_id = p.id 
      WHERE oi.order_id = '${orderId}'
    `);

    const items: OrderItem[] = itemsRes[0]
      ? itemsRes[0].values.map((ival) => ({
          id: ival[0] as string,
          order_id: ival[1] as string,
          product_id: ival[2] as string,
          quantity: ival[3] as number,
          unit_price: ival[4] as number,
          subtotal: ival[5] as number,
          product_name: (ival[6] as string) || 'Producto',
        }))
      : [];

    orders.push({
      id: val[0] as string,
      customer_id: val[1] as string,
      status: val[2] as any,
      service_type: (val[3] as any) || 'DINE_IN',
      table_number: (val[4] as string) || '',
      delivery_address: (val[5] as string) || '',
      subtotal: val[6] as number,
      discount: val[7] as number,
      total: val[8] as number,
      notes: (val[9] as string) || '',
      device_id: val[10] as string,
      created_at: val[11] as string,
      updated_at: val[12] as string,
      customer_name: val[13] as string,
      customer_phone: val[14] as string,
      items,
    });
  }

  return orders;
}

export async function saveOrder(order: Order, items: OrderItem[]): Promise<void> {
  const db = await initSQLite();
  const now = new Date().toISOString();

  // Save order
  db.run(
    `INSERT INTO orders (id, customer_id, status, service_type, table_number, delivery_address, subtotal, discount, total, notes, device_id, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      order.id,
      order.customer_id || null,
      order.status,
      order.service_type || 'DINE_IN',
      order.table_number || '',
      order.delivery_address || '',
      order.subtotal,
      order.discount,
      order.total,
      order.notes,
      order.device_id,
      order.created_at,
      now,
    ]
  );

  // Save order items & create SALE inventory movement for each item
  for (const item of items) {
    db.run(
      `INSERT INTO order_items (id, order_id, product_id, quantity, unit_price, subtotal)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [item.id, item.order_id, item.product_id, item.quantity, item.unit_price, item.subtotal]
    );

    // Get current product stock
    const p = await getProductById(item.product_id);
    if (p) {
      const prevStock = p.stock;
      const newStock = Math.max(0, prevStock - item.quantity);
      db.run(
        `INSERT INTO inventory_movements (id, product_id, movement_type, quantity, previous_stock, new_stock, reference, device_id, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [`mov-sale-${item.id}`, item.product_id, 'SALE', item.quantity, prevStock, newStock, `Venta Pedido #${order.id.substring(0, 8)}`, order.device_id, now]
      );
      db.run(`UPDATE products SET stock = ?, updated_at = ? WHERE id = ?`, [newStock, now, item.product_id]);
    }
  }

  persistDatabase();
}

export async function updateOrderStatus(orderId: string, status: Order['status']): Promise<void> {
  const db = await initSQLite();
  db.run(`UPDATE orders SET status = ?, updated_at = ? WHERE id = ?`, [status, new Date().toISOString(), orderId]);
  persistDatabase();
}

export async function getAllCustomers(): Promise<Customer[]> {
  const db = await initSQLite();
  const res = db.exec('SELECT * FROM customers ORDER BY name ASC');
  if (!res[0]) return [];
  return res[0].values.map((val) => ({
    id: val[0] as string,
    name: val[1] as string,
    phone: val[2] as string,
    email: val[3] as string,
    address: val[4] as string,
    notes: val[5] as string,
    created_at: val[6] as string,
    updated_at: val[7] as string,
  }));
}

export async function saveCustomer(c: Customer): Promise<void> {
  const db = await initSQLite();
  const now = new Date().toISOString();
  db.run(
    `INSERT OR REPLACE INTO customers (id, name, phone, email, address, notes, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [c.id, c.name, c.phone, c.email, c.address, c.notes, c.created_at || now, now]
  );
  persistDatabase();
}
