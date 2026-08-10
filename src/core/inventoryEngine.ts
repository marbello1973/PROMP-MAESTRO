import { MovementType, Product, InventoryMovement } from '../types';
import { v4 as uuidv4 } from 'uuid';
import { getOrCreateDeviceId } from './deviceId';

export function calculateNewStock(currentStock: number, type: MovementType, quantity: number): number {
  if (quantity <= 0) {
    throw new Error('La cantidad del movimiento debe ser superior a 0');
  }

  switch (type) {
    case 'INITIAL':
    case 'PURCHASE':
    case 'RETURN':
      return currentStock + quantity;

    case 'SALE':
      if (currentStock < quantity) {
        throw new Error(`Stock insuficiente. Disponible: ${currentStock}, Solicitado: ${quantity}`);
      }
      return currentStock - quantity;

    case 'TRANSFER':
      return Math.max(0, currentStock - quantity);

    case 'ADJUSTMENT':
      return quantity; // Target exact stock value

    default:
      return currentStock;
  }
}

export function createMovement(
  product: Product,
  movementType: MovementType,
  quantity: number,
  reference: string
): { movement: InventoryMovement; newStock: number } {
  const newStock = calculateNewStock(product.stock, movementType, quantity);
  const deviceId = getOrCreateDeviceId();

  const movement: InventoryMovement = {
    id: `mov-${uuidv4().substring(0, 12)}`,
    product_id: product.id,
    movement_type: movementType,
    quantity,
    previous_stock: product.stock,
    new_stock: newStock,
    reference,
    device_id: deviceId,
    created_at: new Date().toISOString(),
    product_name: product.name,
    product_sku: product.sku,
  };

  return { movement, newStock };
}
