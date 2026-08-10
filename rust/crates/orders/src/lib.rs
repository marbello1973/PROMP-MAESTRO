use prompt_maestro_domain::{Order, OrderItem, OrderStatus};
use chrono::Utc;
use uuid::Uuid;

pub struct OrderEngine;

impl OrderEngine {
    pub fn build_whatsapp_message(order: &Order, items_with_names: &[(String, i32, f64, f64)]) -> String {
        let mut msg = String::new();
        msg.push_str("🛒 *NUEVO PEDIDO DE COMPRA*\n");
        msg.push_str(&format!("📋 *ID Pedido:* {}\n", &order.id[..8]));
        msg.push_str(&format!("📅 *Fecha:* {}\n\n", order.created_at.get(..10).unwrap_or("")));
        msg.push_str("*Detalle de productos:*\n");

        for (name, qty, unit_price, subtotal) in items_with_names {
            msg.push_str(&format!("• *{}* x{} - ${:.2} (Subtotal: ${:.2})\n", name, qty, unit_price, subtotal));
        }

        msg.push_str("\n");
        msg.push_str(&format!("💰 *Subtotal:* ${:.2}\n", order.subtotal));
        if order.discount > 0.0 {
            msg.push_str(&format!("🏷️ *Descuento:* -${:.2}\n", order.discount));
        }
        msg.push_str(&format!("💵 *TOTAL A PAGAR:* ${:.2}\n\n", order.total));

        if !order.notes.is_empty() {
            msg.push_str(&format!("📝 *Observaciones:* {}\n\n", order.notes));
        }

        msg.push_str("✨ _Enviado desde Prompt Maestro App Offline_");
        msg
    }
}
