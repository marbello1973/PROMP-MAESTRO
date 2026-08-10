import { Order } from '../types';

export class OrderEngine {
  static buildWhatsappMessage(order: Order, itemsWithNames: Array<[string, number, number, number]>): string {
    let msg = '';
    msg += '🛒 *NUEVO PEDIDO DE COMPRA*\n';
    msg += `📋 *ID Pedido:* #${order.id.substring(0, 8)}\n`;
    msg += `📅 *Fecha:* ${order.created_at.slice(0, 10)}\n`;
    msg += `👤 *Cliente:* ${order.customer_name || 'Anónimo'}\n`;
    if (order.customer_phone) {
      msg += `📞 *Teléfono:* ${order.customer_phone}\n`;
    }

    if (order.service_type === 'DINE_IN') {
      msg += `📍 *Servicio:* 🏬 EN SITIO / MESA (${order.table_number || 'Mesa Sin Especificar'})\n\n`;
    } else if (order.service_type === 'DELIVERY') {
      msg += `📍 *Servicio:* 🛵 DOMICILIO\n`;
      msg += `🏠 *Dirección de Entrega:* ${order.delivery_address || 'Por confirmar'}\n\n`;
    } else if (order.service_type === 'TAKEAWAY') {
      msg += `📍 *Servicio:* 🛍️ PARA LLEVAR (Recoger en Local)\n\n`;
    } else {
      msg += '\n';
    }

    msg += '*Detalle de productos:*\n';

    const formatCOP = (val: number) =>
      new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(val);

    for (const [name, qty, unitPrice, subtotal] of itemsWithNames) {
      msg += `• *${name}* x${qty} - ${formatCOP(unitPrice)} (Subtotal: ${formatCOP(subtotal)})\n`;
    }

    msg += '\n';
    msg += `💰 *Subtotal:* ${formatCOP(order.subtotal)}\n`;
    if (order.discount > 0) {
      msg += `🏷️ *Descuento:* -${formatCOP(order.discount)}\n`;
    }
    msg += `💵 *TOTAL A PAGAR:* ${formatCOP(order.total)}\n\n`;

    if (order.notes) {
      msg += `📝 *Observaciones:* ${order.notes}\n\n`;
    }

    msg += '✨ _Enviado desde Prompt Maestro App Local-First_';
    return msg;
  }
}
