import Papa from 'papaparse';
import { Product, Category, InventoryMovement, Customer, ImportReport } from '../types';
import { getAllProducts, saveProduct, getAllCategories, saveCategory, getAllMovements, recordInventoryMovement, getAllCustomers, saveCustomer } from '../db/sqlite';
import { getOrCreateDeviceId } from './deviceId';

export function exportToCsv<T extends object>(data: T[], filename: string) {
  const csvString = Papa.unparse(data);
  const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function exportAllEntitiesToCsv() {
  const products = await getAllProducts();
  const categories = await getAllCategories();
  const movements = await getAllMovements();
  const customers = await getAllCustomers();

  exportToCsv(products, `prompt_maestro_productos_${new Date().toISOString().slice(0, 10)}.csv`);
  exportToCsv(categories, `prompt_maestro_categorias_${new Date().toISOString().slice(0, 10)}.csv`);
  exportToCsv(movements, `prompt_maestro_movimientos_${new Date().toISOString().slice(0, 10)}.csv`);
  exportToCsv(customers, `prompt_maestro_clientes_${new Date().toISOString().slice(0, 10)}.csv`);
}

/**
 * Validates and imports CSV data for Products
 */
export async function importProductsFromCsv(fileContent: string): Promise<ImportReport> {
  const report: ImportReport = {
    total_processed: 0,
    new_records: 0,
    updated_records: 0,
    duplicates: 0,
    errors_count: 0,
    error_logs: [],
  };

  const parsed = Papa.parse<any>(fileContent, { header: true, skipEmptyLines: true });

  if (parsed.errors && parsed.errors.length > 0) {
    parsed.errors.forEach((e) => {
      report.errors_count++;
      report.error_logs.push(`Error de sintaxis CSV en línea ${e.row}: ${e.message}`);
    });
  }

  const existingProducts = await getAllProducts();
  const skuMap = new Map<string, Product>();
  existingProducts.forEach((p) => skuMap.set(p.sku.toLowerCase().trim(), p));

  const categories = await getAllCategories();
  const categoryIds = new Set(categories.map((c) => c.id));
  const deviceId = getOrCreateDeviceId();

  for (let idx = 0; idx < parsed.data.length; idx++) {
    const row = parsed.data[idx];
    report.total_processed++;

    const rowNum = idx + 2; // header line offset

    // Validation
    const sku = row.sku ? String(row.sku).trim() : '';
    const name = row.name ? String(row.name).trim() : '';
    const price = parseFloat(row.price);
    const cost = parseFloat(row.cost || '0');
    const stock = parseInt(row.stock || '0', 10);
    const min_stock = parseInt(row.min_stock || '5', 10);
    let category_id = row.category_id ? String(row.category_id).trim() : '';

    if (!sku) {
      report.errors_count++;
      report.error_logs.push(`Línea ${rowNum}: El campo 'sku' es obligatorio.`);
      continue;
    }

    if (!name) {
      report.errors_count++;
      report.error_logs.push(`Línea ${rowNum} (SKU ${sku}): El campo 'name' es obligatorio.`);
      continue;
    }

    if (isNaN(price) || price < 0) {
      report.errors_count++;
      report.error_logs.push(`Línea ${rowNum} (SKU ${sku}): El precio '${row.price}' no es un número válido mayor o igual a 0.`);
      continue;
    }

    if (!categoryIds.has(category_id)) {
      // Fallback category if given one is missing
      category_id = categories[0]?.id || 'cat-empanadas';
    }

    const now = new Date().toISOString();
    const existing = skuMap.get(sku.toLowerCase());

    if (existing) {
      // Check if duplicate exact content
      if (
        existing.name === name &&
        existing.price === price &&
        existing.stock === stock &&
        existing.category_id === category_id
      ) {
        report.duplicates++;
        continue;
      }

      // Update existing
      const updatedProduct: Product = {
        ...existing,
        name,
        description: row.description ? String(row.description).trim() : existing.description,
        category_id,
        price,
        cost: isNaN(cost) ? existing.cost : cost,
        stock: isNaN(stock) ? existing.stock : stock,
        min_stock: isNaN(min_stock) ? existing.min_stock : min_stock,
        image_path: row.image_path ? String(row.image_path).trim() : existing.image_path,
        updated_at: now,
      };

      await saveProduct(updatedProduct);
      report.updated_records++;
    } else {
      // New product
      const newProduct: Product = {
        id: row.id ? String(row.id).trim() : `prod-csv-${Date.now()}-${idx}`,
        sku,
        name,
        description: row.description ? String(row.description).trim() : '',
        category_id,
        price,
        cost: isNaN(cost) ? 0 : cost,
        stock: isNaN(stock) ? 0 : stock,
        min_stock: isNaN(min_stock) ? 5 : min_stock,
        image_path: row.image_path ? String(row.image_path).trim() : 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=600&auto=format&fit=crop&q=80',
        active: true,
        created_at: now,
        updated_at: now,
      };

      await saveProduct(newProduct);

      // Create initial stock movement ledger entry
      if (newProduct.stock > 0) {
        await recordInventoryMovement({
          id: `mov-csv-${newProduct.id}`,
          product_id: newProduct.id,
          movement_type: 'INITIAL',
          quantity: newProduct.stock,
          previous_stock: 0,
          new_stock: newProduct.stock,
          reference: 'Importación CSV',
          device_id: deviceId,
          created_at: now,
        });
      }

      report.new_records++;
    }
  }

  return report;
}
