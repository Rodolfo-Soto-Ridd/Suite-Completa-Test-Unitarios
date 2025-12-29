import { Product } from './Product.js';

/**
 * ShoppingCart - Carrito de compras completo con validación, descuentos y checkout
 */
export class ShoppingCart {
  constructor(inventoryService, discountService) {
    this.items = [];
    this.inventoryService = inventoryService;
    this.discountService = discountService;
    this.discounts = {
      code: 0,
      bulk: 0
    };
    this.createdAt = Date.now();
    this.lastActivity = Date.now();
    this.expirationTime = 30 * 60 * 1000; // 30 minutos
    this.expirationCallback = null;
  }

  // ============ FUNCIONES PURAS DE CÁLCULO ============

  /**
   * Calcula el subtotal del carrito
   * @returns {number}
   */
  getSubtotal() {
    return this.items.reduce((total, item) => {
      return total + (item.price * item.quantity);
    }, 0);
  }

  /**
   * Calcula impuestos
   * @param {number} taxRate - Tasa de impuesto (ej: 0.21 para 21%)
   * @returns {number}
   */
  calculateTaxes(taxRate) {
    return this.getSubtotal() * taxRate;
  }

  /**
   * Calcula el total con impuestos
   * @param {number} taxRate - Tasa de impuesto
   * @returns {number}
   */
  getTotal(taxRate = 0) {
    return this.getSubtotal() + this.calculateTaxes(taxRate);
  }

  /**
   * Calcula el total con descuentos aplicados
   * @returns {number}
   */
  getTotalWithDiscount() {
    const subtotal = this.getSubtotal();
    const totalDiscount = this.discounts.code + this.discounts.bulk;
    return subtotal - totalDiscount;
  }

  // ============ GESTIÓN DE PRODUCTOS ============

  /**
   * Agrega un producto al carrito
   * @param {Product} product
   */
  addItem(product) {
    if (!(product instanceof Product)) {
      throw new Error('El item debe ser una instancia de Product');
    }

    const existingItem = this.items.find(item => item.id === product.id);
    
    if (existingItem) {
      existingItem.quantity += product.quantity;
    } else {
      this.items.push({ ...product });
    }

    this.updateActivity();
  }

  /**
   * Agrega un producto con validación de stock
   * @param {Product} product
   * @param {Object} options - Opciones (timeout, retries)
   * @returns {Promise<void>}
   */
  async addItemWithValidation(product, options = {}) {
    const { timeout = 5000, retries = 1 } = options;
    
    let lastError;
    
    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        // Verificar stock con timeout
        const hasStock = await this.withTimeout(
          this.inventoryService.checkStock(product.id, product.quantity),
          timeout,
          'Timeout al verificar stock'
        );

        if (!hasStock) {
          throw new Error(`Stock insuficiente para el producto ${product.name}`);
        }

        // Agregar al carrito
        this.addItem(product);

        // Actualizar inventario
        await this.inventoryService.updateStock(product.id, -product.quantity);
        
        return;
      } catch (error) {
        lastError = error;
        if (attempt === retries) {
          throw error;
        }
        // Esperar antes de reintentar
        await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
      }
    }
    
    throw lastError;
  }

  /**
   * Remueve un producto del carrito
   * @param {string} productId
   */
  removeItem(productId) {
    this.items = this.items.filter(item => item.id !== productId);
    this.updateActivity();
  }

  /**
   * Actualiza la cantidad de un producto
   * @param {string} productId
   * @param {number} newQuantity
   */
  updateQuantity(productId, newQuantity) {
    if (!Number.isInteger(newQuantity) || newQuantity <= 0) {
      throw new Error('La cantidad debe ser un número entero positivo');
    }

    const item = this.items.find(item => item.id === productId);
    if (item) {
      item.quantity = newQuantity;
      this.updateActivity();
    }
  }

  /**
   * Limpia el carrito
   */
  clear() {
    this.items = [];
    this.discounts = { code: 0, bulk: 0 };
    this.updateActivity();
  }

  /**
   * Verifica si el carrito está vacío
   * @returns {boolean}
   */
  isEmpty() {
    return this.items.length === 0;
  }

  /**
   * Obtiene el número de productos únicos
   * @returns {number}
   */
  getItemCount() {
    return this.items.length;
  }

  // ============ DESCUENTOS ============

  /**
   * Aplica un código de descuento
   * @param {string} code
   * @returns {Promise<void>}
   */
  async applyDiscountCode(code) {
    const isValid = await this.discountService.validateCode(code);
    
    if (!isValid) {
      throw new Error('Código de descuento inválido');
    }

    const discountPercentage = await this.discountService.getDiscountAmount(code);
    const subtotal = this.getSubtotal();
    
    this.discounts.code = subtotal * discountPercentage;
  }

  /**
   * Aplica descuento por cantidad (bulk discount)
   * @returns {number} - Monto del descuento
   */
  applyBulkDiscount() {
    const discount = this.discountService.calculateBulkDiscount(this.items);
    this.discounts.bulk = discount;
    return discount;
  }

  // ============ TRANSFORMACIÓN DE OBJETOS ============

  /**
   * Convierte el carrito a formato JSON
   * @returns {Object}
   */
  toJSON() {
    return {
      items: this.items.map(item => ({
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        total: item.price * item.quantity
      })),
      subtotal: this.getSubtotal(),
      itemCount: this.getItemCount(),
      discounts: this.discounts,
      totalWithDiscount: this.getTotalWithDiscount(),
      createdAt: this.createdAt
    };
  }

  /**
   * Crea un carrito desde datos JSON
   * @param {Object} data
   * @param {InventoryService} inventoryService
   * @param {DiscountService} discountService
   * @returns {ShoppingCart}
   */
  static fromJSON(data, inventoryService, discountService) {
    const cart = new ShoppingCart(inventoryService, discountService);
    
    if (data.items && Array.isArray(data.items)) {
      data.items.forEach(itemData => {
        const product = new Product(
          itemData.id,
          itemData.name,
          itemData.price,
          itemData.quantity
        );
        cart.addItem(product);
      });
    }
    
    return cart;
  }

  /**
   * Obtiene resumen del carrito
   * @returns {Object}
   */
  getSummary() {
    const totalItems = this.items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = this.getSubtotal();
    
    return {
      totalItems,
      uniqueProducts: this.items.length,
      subtotal,
      averageItemPrice: totalItems > 0 ? subtotal / totalItems : 0
    };
  }

  // ============ CHECKOUT Y PAGOS ============

  /**
   * Procesa el checkout
   * @returns {Promise<Object>}
   */
  async checkout() {
    if (this.isEmpty()) {
      throw new Error('El carrito está vacío');
    }

    // Validar stock de todos los productos
    for (const item of this.items) {
      const hasStock = await this.inventoryService.checkStock(item.id, item.quantity);
      if (!hasStock) {
        throw new Error(`Stock insuficiente para ${item.name}`);
      }
    }

    // Actualizar inventario
    for (const item of this.items) {
      await this.inventoryService.updateStock(item.id, -item.quantity);
    }

    const result = {
      success: true,
      orderId: this.generateOrderId(),
      total: this.getTotalWithDiscount(),
      timestamp: Date.now()
    };

    // Limpiar carrito después del checkout exitoso
    this.clear();

    return result;
  }

  /**
   * Procesa un pago
   * @param {string} paymentMethod
   * @param {number} amount
   * @returns {Promise<Object>}
   */
  async processPayment(paymentMethod, amount) {
    // Simular procesamiento de pago
    await new Promise(resolve => setTimeout(resolve, 1000));

    return {
      status: 'approved',
      transactionId: this.generateTransactionId(),
      amount,
      method: paymentMethod,
      timestamp: Date.now()
    };
  }

  // ============ EXPIRACIÓN Y TIMERS ============

  /**
   * Actualiza el tiempo de última actividad
   */
  updateActivity() {
    this.lastActivity = Date.now();
  }

  /**
   * Verifica si el carrito ha expirado
   * @returns {boolean}
   */
  isExpired() {
    const now = Date.now();
    const isExpired = (now - this.lastActivity) > this.expirationTime;
    
    if (isExpired && this.expirationCallback) {
      this.expirationCallback(this);
    }
    
    return isExpired;
  }

  /**
   * Establece callback de expiración
   * @param {Function} callback
   */
  setExpirationCallback(callback) {
    this.expirationCallback = callback;
  }

  // ============ UTILIDADES ============

  /**
   * Ejecuta una promesa con timeout
   * @param {Promise} promise
   * @param {number} timeoutMs
   * @param {string} errorMessage
   * @returns {Promise}
   */
  withTimeout(promise, timeoutMs, errorMessage) {
    return Promise.race([
      promise,
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error(errorMessage)), timeoutMs)
      )
    ]);
  }

  /**
   * Genera un ID de orden único
   * @returns {string}
   */
  generateOrderId() {
    return `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Genera un ID de transacción único
   * @returns {string}
   */
  generateTransactionId() {
    return `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}