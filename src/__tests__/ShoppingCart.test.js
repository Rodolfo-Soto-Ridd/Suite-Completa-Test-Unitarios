import { ShoppingCart } from '../ShoppingCart.js';
import { Product } from '../Product.js';
import { InventoryService } from '../services/InventoryService.js';
import { DiscountService } from '../services/DiscountService.js';

describe('ShoppingCart - Suite Completa de Tests', () => {
  let cart;
  let inventoryService;
  let discountService;

  beforeEach(() => {
    // Setup antes de cada test
    inventoryService = new InventoryService();
    discountService = new DiscountService();
    cart = new ShoppingCart(inventoryService, discountService);
  });

  afterEach(() => {
    // Cleanup después de cada test
    jest.clearAllMocks();
  });

  describe('1. Funciones Puras de Cálculo', () => {
    test('debe calcular el subtotal correctamente con un producto', () => {
      const product = new Product('P001', 'Laptop', 1000, 2);
      cart.addItem(product);
      
      expect(cart.getSubtotal()).toBe(2000);
    });

    test('debe calcular el subtotal con múltiples productos', () => {
      cart.addItem(new Product('P001', 'Laptop', 1000, 2));
      cart.addItem(new Product('P002', 'Mouse', 25, 3));
      cart.addItem(new Product('P003', 'Teclado', 75, 1));
      
      expect(cart.getSubtotal()).toBe(2150);
    });

    test('debe calcular el subtotal como 0 cuando el carrito está vacío', () => {
      expect(cart.getSubtotal()).toBe(0);
    });

    test('debe calcular impuestos correctamente (21%)', () => {
      cart.addItem(new Product('P001', 'Laptop', 1000, 1));
      
      const taxes = cart.calculateTaxes(0.21);
      expect(taxes).toBe(210);
    });

    test('debe calcular el total con impuestos', () => {
      cart.addItem(new Product('P001', 'Laptop', 1000, 1));
      
      const total = cart.getTotal(0.21);
      expect(total).toBe(1210);
    });
  });

  describe('2. Validación de Datos', () => {
    test('debe validar que el precio sea positivo', () => {
      expect(() => {
        new Product('P001', 'Producto', -100, 1);
      }).toThrow('El precio debe ser mayor a 0');
    });

    test('debe validar que la cantidad sea un número entero positivo', () => {
      expect(() => {
        new Product('P001', 'Producto', 100, -1);
      }).toThrow('La cantidad debe ser un número entero positivo');
    });

    test('debe validar que la cantidad sea un entero', () => {
      expect(() => {
        new Product('P001', 'Producto', 100, 2.5);
      }).toThrow('La cantidad debe ser un número entero positivo');
    });

    test('debe validar que el ID del producto no esté vacío', () => {
      expect(() => {
        new Product('', 'Producto', 100, 1);
      }).toThrow('El ID del producto es requerido');
    });

    test('debe validar que el nombre del producto no esté vacío', () => {
      expect(() => {
        new Product('P001', '', 100, 1);
      }).toThrow('El nombre del producto es requerido');
    });

    test('debe lanzar error al agregar producto con stock insuficiente', async () => {
      jest.spyOn(inventoryService, 'checkStock').mockResolvedValue(false);
      
      const product = new Product('P001', 'Laptop', 1000, 5);
      
      await expect(cart.addItemWithValidation(product)).rejects.toThrow(
        'Stock insuficiente para el producto Laptop'
      );
    });
  });

  describe('3. Transformación de Objetos', () => {
    test('debe transformar el carrito a formato JSON', () => {
      cart.addItem(new Product('P001', 'Laptop', 1000, 2));
      cart.addItem(new Product('P002', 'Mouse', 25, 1));
      
      const json = cart.toJSON();
      
      expect(json).toHaveProperty('items');
      expect(json).toHaveProperty('subtotal');
      expect(json).toHaveProperty('itemCount');
      expect(json.items).toHaveLength(2);
      expect(json.subtotal).toBe(2025);
      expect(json.itemCount).toBe(2);
    });

    test('debe crear carrito desde JSON', () => {
      const jsonData = {
        items: [
          { id: 'P001', name: 'Laptop', price: 1000, quantity: 2 },
          { id: 'P002', name: 'Mouse', price: 25, quantity: 1 }
        ]
      };
      
      const newCart = ShoppingCart.fromJSON(jsonData, inventoryService, discountService);
      
      expect(newCart.getItemCount()).toBe(2);
      expect(newCart.getSubtotal()).toBe(2025);
    });

    test('debe obtener resumen del carrito', () => {
      cart.addItem(new Product('P001', 'Laptop', 1000, 2));
      cart.addItem(new Product('P002', 'Mouse', 25, 1));
      
      const summary = cart.getSummary();
      
      expect(summary).toEqual({
        totalItems: 2,
        uniqueProducts: 2,
        subtotal: 2025,
        averageItemPrice: 1012.5
      });
    });
  });

  describe('4. Mocks y Spies - Validación de Stock', () => {
    test('debe verificar stock antes de agregar producto', async () => {
      const checkStockSpy = jest.spyOn(inventoryService, 'checkStock')
        .mockResolvedValue(true);
      
      const product = new Product('P001', 'Laptop', 1000, 2);
      await cart.addItemWithValidation(product);
      
      expect(checkStockSpy).toHaveBeenCalledWith('P001', 2);
      expect(checkStockSpy).toHaveBeenCalledTimes(1);
    });

    test('debe actualizar inventario después de agregar producto', async () => {
      jest.spyOn(inventoryService, 'checkStock').mockResolvedValue(true);
      const updateStockSpy = jest.spyOn(inventoryService, 'updateStock')
        .mockResolvedValue(true);
      
      const product = new Product('P001', 'Laptop', 1000, 2);
      await cart.addItemWithValidation(product);
      
      expect(updateStockSpy).toHaveBeenCalledWith('P001', -2);
    });

    test('debe manejar error de servicio de inventario', async () => {
      jest.spyOn(inventoryService, 'checkStock')
        .mockRejectedValue(new Error('Servicio no disponible'));
      
      const product = new Product('P001', 'Laptop', 1000, 2);
      
      await expect(cart.addItemWithValidation(product)).rejects.toThrow(
        'Servicio no disponible'
      );
    });
  });

  describe('5. Sistema de Descuentos con Mocks', () => {
    test('debe aplicar descuento por código promocional', async () => {
      jest.spyOn(discountService, 'validateCode').mockResolvedValue(true);
      jest.spyOn(discountService, 'getDiscountAmount').mockResolvedValue(0.15);
      
      cart.addItem(new Product('P001', 'Laptop', 1000, 1));
      await cart.applyDiscountCode('SAVE15');
      
      const total = cart.getTotalWithDiscount();
      expect(total).toBe(850); // 1000 - 15%
    });

    test('debe rechazar código de descuento inválido', async () => {
      jest.spyOn(discountService, 'validateCode').mockResolvedValue(false);
      
      cart.addItem(new Product('P001', 'Laptop', 1000, 1));
      
      await expect(cart.applyDiscountCode('INVALID')).rejects.toThrow(
        'Código de descuento inválido'
      );
    });

    test('debe aplicar descuento por cantidad (3x2)', () => {
      const calculateBulkDiscountSpy = jest.spyOn(discountService, 'calculateBulkDiscount')
        .mockReturnValue(50);
      
      cart.addItem(new Product('P001', 'Mouse', 25, 3));
      const discount = cart.applyBulkDiscount();
      
      expect(calculateBulkDiscountSpy).toHaveBeenCalled();
      expect(discount).toBe(50);
    });

    test('debe acumular múltiples descuentos correctamente', async () => {
      jest.spyOn(discountService, 'validateCode').mockResolvedValue(true);
      jest.spyOn(discountService, 'getDiscountAmount').mockResolvedValue(0.10);
      jest.spyOn(discountService, 'calculateBulkDiscount').mockReturnValue(100);
      
      cart.addItem(new Product('P001', 'Laptop', 1000, 3));
      await cart.applyDiscountCode('SAVE10');
      cart.applyBulkDiscount();
      
      // Subtotal: 3000
      // Descuento por código: 300 (10%)
      // Descuento por cantidad: 100
      // Total: 2600
      expect(cart.getTotalWithDiscount()).toBe(2600);
    });
  });

  describe('6. Testing Asíncrono - Promesas y Async/Await', () => {
    test('debe procesar checkout de forma asíncrona', async () => {
      jest.spyOn(inventoryService, 'checkStock').mockResolvedValue(true);
      jest.spyOn(inventoryService, 'updateStock').mockResolvedValue(true);
      
      cart.addItem(new Product('P001', 'Laptop', 1000, 1));
      
      const result = await cart.checkout();
      
      expect(result).toEqual({
        success: true,
        orderId: expect.any(String),
        total: 1000,
        timestamp: expect.any(Number)
      });
    });

    test('debe manejar error durante checkout', async () => {
      jest.spyOn(inventoryService, 'checkStock').mockResolvedValue(true);
      jest.spyOn(inventoryService, 'updateStock')
        .mockRejectedValue(new Error('Error de actualización'));
      
      cart.addItem(new Product('P001', 'Laptop', 1000, 1));
      
      await expect(cart.checkout()).rejects.toThrow('Error de actualización');
    });

    test('debe procesar pago con timeout', async () => {
      jest.spyOn(inventoryService, 'checkStock').mockResolvedValue(true);
      
      const product = new Product('P001', 'Laptop', 1000, 1);
      cart.addItem(product);
      
      const paymentPromise = cart.processPayment('credit-card', 1000);
      
      await expect(paymentPromise).resolves.toEqual({
        status: 'approved',
        transactionId: expect.any(String),
        amount: 1000
      });
    }, 3000);
  });

  describe('7. Testing con Timers', () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    test('debe expirar carrito después de 30 minutos de inactividad', () => {
      cart.addItem(new Product('P001', 'Laptop', 1000, 1));
      
      expect(cart.isExpired()).toBe(false);
      
      // Avanzar 30 minutos
      jest.advanceTimersByTime(30 * 60 * 1000);
      
      expect(cart.isExpired()).toBe(true);
    });

    test('debe renovar tiempo de expiración al agregar productos', () => {
      cart.addItem(new Product('P001', 'Laptop', 1000, 1));
      
      // Avanzar 25 minutos
      jest.advanceTimersByTime(25 * 60 * 1000);
      
      // Agregar otro producto
      cart.addItem(new Product('P002', 'Mouse', 25, 1));
      
      // Avanzar otros 25 minutos (50 total desde el primer producto)
      jest.advanceTimersByTime(25 * 60 * 1000);
      
      // No debe estar expirado porque se renovó al agregar el segundo producto
      expect(cart.isExpired()).toBe(false);
    });

    test('debe ejecutar callback de expiración', () => {
      const onExpire = jest.fn();
      cart.setExpirationCallback(onExpire);
      
      cart.addItem(new Product('P001', 'Laptop', 1000, 1));
      
      jest.advanceTimersByTime(30 * 60 * 1000);
      
      expect(onExpire).toHaveBeenCalledWith(cart);
    });
  });

  describe('8. Manejo de Errores Asíncronos', () => {
    test('debe manejar timeout en verificación de stock', async () => {
      jest.spyOn(inventoryService, 'checkStock')
        .mockImplementation(() => new Promise((resolve) => {
          setTimeout(() => resolve(true), 10000);
        }));
      
      const product = new Product('P001', 'Laptop', 1000, 1);
      
      await expect(
        cart.addItemWithValidation(product, { timeout: 1000 })
      ).rejects.toThrow('Timeout al verificar stock');
    });

    test('debe reintentar operación fallida', async () => {
      let attempts = 0;
      jest.spyOn(inventoryService, 'checkStock')
        .mockImplementation(() => {
          attempts++;
          if (attempts < 3) {
            return Promise.reject(new Error('Error temporal'));
          }
          return Promise.resolve(true);
        });
      
      const product = new Product('P001', 'Laptop', 1000, 1);
      await cart.addItemWithValidation(product, { retries: 3 });
      
      expect(attempts).toBe(3);
      expect(cart.getItemCount()).toBe(1);
    });

    test('debe lanzar error después de agotar reintentos', async () => {
      jest.spyOn(inventoryService, 'checkStock')
        .mockRejectedValue(new Error('Error persistente'));
      
      const product = new Product('P001', 'Laptop', 1000, 1);
      
      await expect(
        cart.addItemWithValidation(product, { retries: 2 })
      ).rejects.toThrow('Error persistente');
    });
  });

  describe('9. Tests de Integración', () => {
    test('flujo completo: agregar productos, aplicar descuento y checkout', async () => {
      // Configurar mocks
      jest.spyOn(inventoryService, 'checkStock').mockResolvedValue(true);
      jest.spyOn(inventoryService, 'updateStock').mockResolvedValue(true);
      jest.spyOn(discountService, 'validateCode').mockResolvedValue(true);
      jest.spyOn(discountService, 'getDiscountAmount').mockResolvedValue(0.20);
      
      // Agregar productos
      await cart.addItemWithValidation(new Product('P001', 'Laptop', 1000, 2));
      await cart.addItemWithValidation(new Product('P002', 'Mouse', 50, 2));
      
      expect(cart.getSubtotal()).toBe(2100);
      
      // Aplicar descuento
      await cart.applyDiscountCode('SAVE20');
      
      expect(cart.getTotalWithDiscount()).toBe(1680);
      
      // Checkout
      const result = await cart.checkout();
      
      expect(result.success).toBe(true);
      expect(result.total).toBe(1680);
    });

    test('debe vaciar el carrito después de checkout exitoso', async () => {
      jest.spyOn(inventoryService, 'checkStock').mockResolvedValue(true);
      jest.spyOn(inventoryService, 'updateStock').mockResolvedValue(true);
      
      cart.addItem(new Product('P001', 'Laptop', 1000, 1));
      
      await cart.checkout();
      
      expect(cart.isEmpty()).toBe(true);
      expect(cart.getItemCount()).toBe(0);
    });
  });

  describe('10. Tests de Edge Cases', () => {
    test('debe manejar carrito vacío en checkout', async () => {
      await expect(cart.checkout()).rejects.toThrow(
        'El carrito está vacío'
      );
    });

    test('debe manejar cantidad 0 al agregar producto', () => {
      expect(() => {
        new Product('P001', 'Laptop', 1000, 0);
      }).toThrow('La cantidad debe ser un número entero positivo');
    });

    test('debe remover producto correctamente', () => {
      cart.addItem(new Product('P001', 'Laptop', 1000, 2));
      cart.addItem(new Product('P002', 'Mouse', 25, 1));
      
      cart.removeItem('P001');
      
      expect(cart.getItemCount()).toBe(1);
      expect(cart.getSubtotal()).toBe(25);
    });

    test('debe actualizar cantidad de producto existente', () => {
      cart.addItem(new Product('P001', 'Laptop', 1000, 2));
      cart.updateQuantity('P001', 5);
      
      expect(cart.getSubtotal()).toBe(5000);
    });

    test('debe limpiar carrito completamente', () => {
      cart.addItem(new Product('P001', 'Laptop', 1000, 2));
      cart.addItem(new Product('P002', 'Mouse', 25, 3));
      
      cart.clear();
      
      expect(cart.isEmpty()).toBe(true);
      expect(cart.getSubtotal()).toBe(0);
    });
  });
});