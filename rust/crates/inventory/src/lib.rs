use prompt_maestro_domain::{DomainError, InventoryMovement, MovementType, Product};
use chrono::Utc;
use uuid::Uuid;

pub struct InventoryEngine;

impl InventoryEngine {
    pub fn calculate_new_stock(current_stock: i32, movement_type: &MovementType, quantity: i32) -> Result<i32, DomainError> {
        if quantity <= 0 {
            return Err(DomainError::Validation("La cantidad del movimiento debe ser mayor a 0".into()));
        }

        let new_stock = match movement_type {
            MovementType::INITIAL | MovementType::PURCHASE | MovementType::RETURN => current_stock + quantity,
            MovementType::SALE => {
                if current_stock < quantity {
                    return Err(DomainError::InsufficientStock("Stock insuficiente para realizar la venta".into()));
                }
                current_stock - quantity
            }
            MovementType::ADJUSTMENT => quantity, // Set absolute target
            MovementType::TRANSFER => current_stock - quantity,
        };

        Ok(new_stock)
    }

    pub fn create_movement(
        product: &Product,
        movement_type: MovementType,
        quantity: i32,
        reference: String,
        device_id: String,
    ) -> Result<(InventoryMovement, i32), DomainError> {
        let previous_stock = product.stock;
        let new_stock = Self::calculate_new_stock(previous_stock, &movement_type, quantity)?;

        let movement = InventoryMovement {
            id: Uuid::new_v4().to_string(),
            product_id: product.id.clone(),
            movement_type,
            quantity,
            previous_stock,
            new_stock,
            reference,
            device_id,
            created_at: Utc::now().to_rfc3339(),
        };

        Ok((movement, new_stock))
    }
}
