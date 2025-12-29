/**
 * Funciones de utilidad puras para cálculos del carrito
 */

/**
 * Formatea un precio a formato de moneda
 * @param {number} amount - Cantidad a formatear
 * @param {string} currency - Código de moneda
 * @returns {string}
 */
export function formatCurrency(amount, currency = 'USD') {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: currency
  }).format(amount);
}

/**
 * Calcula el precio unitario promedio de una lista de productos
 * @param {Array} products - Lista de productos
 * @returns {number}
 */
export function calculateAveragePrice(products) {
  if (!products || products.length === 0) {
    return 0;
  }

  const total = products.reduce((sum, product) => sum + product.price, 0);
  return total / products.length;
}

/**
 * Agrupa productos por categoría
 * @param {Array} products - Lista de productos
 * @returns {Object}
 */
export function groupByCategory(products) {
  return products.reduce((groups, product) => {
    const category = product.category || 'Sin categoría';
    if (!groups[category]) {
      groups[category] = [];
    }
    groups[category].push(product);
    return groups;
  }, {});
}

/**
 * Calcula el peso total del envío
 * @param {Array} items - Items del carrito
 * @returns {number}
 */
export function calculateShippingWeight(items) {
  return items.reduce((total, item) => {
    const weight = item.weight || 0;
    return total + (weight * item.quantity);
  }, 0);
}

/**
 * Calcula el costo de envío basado en el peso
 * @param {number} weight - Peso total en kg
 * @returns {number}
 */
export function calculateShippingCost(weight) {
  if (weight <= 0) return 0;
  if (weight <= 1) return 5;
  if (weight <= 5) return 10;
  if (weight <= 10) return 20;
  return 20 + ((weight - 10) * 2);
}

/**
 * Valida un email
 * @param {string} email
 * @returns {boolean}
 */
export function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Valida un número de tarjeta de crédito (algoritmo de Luhn)
 * @param {string} cardNumber
 * @returns {boolean}
 */
export function isValidCreditCard(cardNumber) {
  // Remover espacios y guiones
  const cleaned = cardNumber.replace(/[\s-]/g, '');
  
  if (!/^\d+$/.test(cleaned)) {
    return false;
  }

  let sum = 0;
  let isEven = false;

  // Iterar desde el final
  for (let i = cleaned.length - 1; i >= 0; i--) {
    let digit = parseInt(cleaned[i], 10);

    if (isEven) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }

    sum += digit;
    isEven = !isEven;
  }

  return sum % 10 === 0;
}

/**
 * Calcula el tiempo estimado de entrega
 * @param {Date} orderDate - Fecha de orden
 * @param {number} processingDays - Días de procesamiento
 * @param {number} shippingDays - Días de envío
 * @returns {Date}
 */
export function calculateDeliveryDate(orderDate, processingDays, shippingDays) {
  const totalDays = processingDays + shippingDays;
  const deliveryDate = new Date(orderDate);
  deliveryDate.setDate(deliveryDate.getDate() + totalDays);
  return deliveryDate;
}

/**
 * Convierte un objeto a query string
 * @param {Object} params
 * @returns {string}
 */
export function toQueryString(params) {
  return Object.keys(params)
    .filter(key => params[key] !== null && params[key] !== undefined)
    .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`)
    .join('&');
}

/**
 * Genera un código de descuento aleatorio
 * @param {number} length - Longitud del código
 * @returns {string}
 */
export function generateDiscountCode(length = 8) {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < length; i++) {
    code += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return code;
}