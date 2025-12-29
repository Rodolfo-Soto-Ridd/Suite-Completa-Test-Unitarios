/**
 * DiscountService - Servicio para gestionar descuentos
 */
export class DiscountService {
  constructor() {
    // Códigos de descuento válidos
    this.discountCodes = new Map([
      ['SAVE10', 0.10],
      ['SAVE15', 0.15],
      ['SAVE20', 0.20],
      ['SAVE25', 0.25],
      ['SUMMER2024', 0.30]
    ]);
  }

  /**
   * Valida un código de descuento
   * @param {string} code - Código a validar
   * @returns {Promise<boolean>}
   */
  async validateCode(code) {
    // Simular llamada a API
    await this.delay(150);
    return this.discountCodes.has(code);
  }

  /**
   * Obtiene el porcentaje de descuento para un código
   * @param {string} code - Código de descuento
   * @returns {Promise<number>}
   */
  async getDiscountAmount(code) {
    await this.delay(100);
    
    if (!this.discountCodes.has(code)) {
      throw new Error('Código de descuento no encontrado');
    }
    
    return this.discountCodes.get(code);
  }

  /**
   * Calcula descuento por compra en cantidad (bulk discount)
   * Ejemplo: 3x2, lleva 3 paga 2
   * @param {Array} items - Productos en el carrito
   * @returns {number} - Monto del descuento
   */
  calculateBulkDiscount(items) {
    let discount = 0;
    
    items.forEach(item => {
      // Si compra 3 o más unidades, obtiene descuento del más barato gratis
      if (item.quantity >= 3) {
        const freeItems = Math.floor(item.quantity / 3);
        discount += item.price * freeItems;
      }
    });
    
    return discount;
  }

  /**
   * Calcula descuento por volumen (mayor cantidad, mayor descuento)
   * @param {number} subtotal - Subtotal del carrito
   * @returns {number} - Porcentaje de descuento
   */
  calculateVolumeDiscount(subtotal) {
    if (subtotal >= 5000) return 0.20;
    if (subtotal >= 3000) return 0.15;
    if (subtotal >= 1000) return 0.10;
    if (subtotal >= 500) return 0.05;
    return 0;
  }

  /**
   * Agrega un nuevo código de descuento
   */
  addDiscountCode(code, percentage) {
    if (percentage < 0 || percentage > 1) {
      throw new Error('El porcentaje debe estar entre 0 y 1');
    }
    this.discountCodes.set(code, percentage);
  }

  /**
   * Simula delay asíncrono
   */
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}