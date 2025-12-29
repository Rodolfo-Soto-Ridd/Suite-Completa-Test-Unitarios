import {
  formatCurrency,
  calculateAveragePrice,
  groupByCategory,
  calculateShippingWeight,
  calculateShippingCost,
  isValidEmail,
  isValidCreditCard,
  calculateDeliveryDate,
  toQueryString,
  generateDiscountCode
} from '../utils/helpers.js';

describe('Helpers - Tests de Funciones Puras', () => {
  
  describe('formatCurrency', () => {
    test('debe formatear cantidad en USD', () => {
      expect(formatCurrency(1234.56, 'USD')).toMatch(/1.*234.*56/);
    });

    test('debe formatear cantidad en EUR', () => {
      expect(formatCurrency(1000, 'EUR')).toMatch(/1.*000/);
    });

    test('debe manejar 0', () => {
      const result = formatCurrency(0, 'USD');
      expect(result).toContain('0');
    });

    test('debe manejar números negativos', () => {
      const result = formatCurrency(-100, 'USD');
      expect(result).toContain('100');
    });
  });

  describe('calculateAveragePrice', () => {
    test('debe calcular promedio de precios', () => {
      const products = [
        { name: 'A', price: 100 },
        { name: 'B', price: 200 },
        { name: 'C', price: 300 }
      ];
      
      expect(calculateAveragePrice(products)).toBe(200);
    });

    test('debe retornar 0 para array vacío', () => {
      expect(calculateAveragePrice([])).toBe(0);
    });

    test('debe retornar 0 para null', () => {
      expect(calculateAveragePrice(null)).toBe(0);
    });

    test('debe calcular promedio con un solo producto', () => {
      const products = [{ name: 'A', price: 50 }];
      expect(calculateAveragePrice(products)).toBe(50);
    });
  });

  describe('groupByCategory', () => {
    test('debe agrupar productos por categoría', () => {
      const products = [
        { name: 'Laptop', category: 'Electrónica', price: 1000 },
        { name: 'Mouse', category: 'Electrónica', price: 25 },
        { name: 'Silla', category: 'Muebles', price: 200 }
      ];

      const grouped = groupByCategory(products);

      expect(grouped['Electrónica']).toHaveLength(2);
      expect(grouped['Muebles']).toHaveLength(1);
    });

    test('debe manejar productos sin categoría', () => {
      const products = [
        { name: 'Producto1', price: 100 }
      ];

      const grouped = groupByCategory(products);

      expect(grouped['Sin categoría']).toHaveLength(1);
    });

    test('debe retornar objeto vacío para array vacío', () => {
      const grouped = groupByCategory([]);
      expect(grouped).toEqual({});
    });
  });

  describe('calculateShippingWeight', () => {
    test('debe calcular peso total con cantidades', () => {
      const items = [
        { name: 'Laptop', weight: 2, quantity: 2 },
        { name: 'Mouse', weight: 0.2, quantity: 3 }
      ];

      const totalWeight = calculateShippingWeight(items);
      expect(totalWeight).toBe(4.6);
    });

    test('debe retornar 0 para items sin peso', () => {
      const items = [
        { name: 'Item', quantity: 5 }
      ];

      expect(calculateShippingWeight(items)).toBe(0);
    });

    test('debe manejar array vacío', () => {
      expect(calculateShippingWeight([])).toBe(0);
    });
  });

  describe('calculateShippingCost', () => {
    test('debe calcular costo para peso <= 1kg', () => {
      expect(calculateShippingCost(0.5)).toBe(5);
      expect(calculateShippingCost(1)).toBe(5);
    });

    test('debe calcular costo para peso entre 1-5kg', () => {
      expect(calculateShippingCost(3)).toBe(10);
      expect(calculateShippingCost(5)).toBe(10);
    });

    test('debe calcular costo para peso entre 5-10kg', () => {
      expect(calculateShippingCost(7)).toBe(20);
      expect(calculateShippingCost(10)).toBe(20);
    });

    test('debe calcular costo para peso > 10kg', () => {
      expect(calculateShippingCost(15)).toBe(30); // 20 + (5 * 2)
      expect(calculateShippingCost(20)).toBe(40); // 20 + (10 * 2)
    });

    test('debe retornar 0 para peso 0 o negativo', () => {
      expect(calculateShippingCost(0)).toBe(0);
      expect(calculateShippingCost(-5)).toBe(0);
    });
  });

  describe('isValidEmail', () => {
    test('debe validar emails correctos', () => {
      expect(isValidEmail('usuario@ejemplo.com')).toBe(true);
      expect(isValidEmail('test.user@domain.co.uk')).toBe(true);
      expect(isValidEmail('user+tag@example.com')).toBe(true);
    });

    test('debe rechazar emails inválidos', () => {
      expect(isValidEmail('invalid')).toBe(false);
      expect(isValidEmail('invalid@')).toBe(false);
      expect(isValidEmail('@example.com')).toBe(false);
      expect(isValidEmail('user @example.com')).toBe(false);
      expect(isValidEmail('')).toBe(false);
    });
  });

  describe('isValidCreditCard', () => {
    test('debe validar tarjetas válidas (Visa de prueba)', () => {
      // Número de prueba válido con algoritmo de Luhn
      expect(isValidCreditCard('4532015112830366')).toBe(true);
      expect(isValidCreditCard('4532-0151-1283-0366')).toBe(true);
      expect(isValidCreditCard('4532 0151 1283 0366')).toBe(true);
    });

    test('debe rechazar tarjetas inválidas', () => {
      expect(isValidCreditCard('1234567890123456')).toBe(false);
      expect(isValidCreditCard('1111111111111111')).toBe(false);
    });

    test('debe rechazar números con caracteres no numéricos', () => {
      expect(isValidCreditCard('1234abcd5678efgh')).toBe(false);
      expect(isValidCreditCard('')).toBe(false);
    });
  });

  describe('calculateDeliveryDate', () => {
    test('debe calcular fecha de entrega correctamente', () => {
      const orderDate = new Date('2024-01-01');
      const deliveryDate = calculateDeliveryDate(orderDate, 2, 3);
      
      expect(deliveryDate.getDate()).toBe(6); // 1 + 5 días
      expect(deliveryDate.getMonth()).toBe(0); // Enero
    });

    test('debe manejar cambio de mes', () => {
      const orderDate = new Date('2024-01-28');
      const deliveryDate = calculateDeliveryDate(orderDate, 2, 3);
      
      expect(deliveryDate.getMonth()).toBe(1); // Febrero
    });

    test('debe manejar 0 días', () => {
      const orderDate = new Date('2024-01-15');
      const deliveryDate = calculateDeliveryDate(orderDate, 0, 0);
      
      expect(deliveryDate.getDate()).toBe(15);
    });
  });

  describe('toQueryString', () => {
    test('debe convertir objeto a query string', () => {
      const params = {
        name: 'John Doe',
        age: 30,
        city: 'New York'
      };

      const queryString = toQueryString(params);
      
      expect(queryString).toContain('name=John%20Doe');
      expect(queryString).toContain('age=30');
      expect(queryString).toContain('city=New%20York');
    });

    test('debe omitir valores null y undefined', () => {
      const params = {
        name: 'John',
        age: null,
        city: undefined,
        country: 'USA'
      };

      const queryString = toQueryString(params);
      
      expect(queryString).not.toContain('age');
      expect(queryString).not.toContain('city');
      expect(queryString).toContain('name=John');
      expect(queryString).toContain('country=USA');
    });

    test('debe manejar objeto vacío', () => {
      expect(toQueryString({})).toBe('');
    });

    test('debe codificar caracteres especiales', () => {
      const params = {
        search: 'test & query'
      };

      const queryString = toQueryString(params);
      expect(queryString).toContain('search=test%20%26%20query');
    });
  });

  describe('generateDiscountCode', () => {
    test('debe generar código de longitud especificada', () => {
      const code = generateDiscountCode(10);
      expect(code).toHaveLength(10);
    });

    test('debe generar código de longitud por defecto (8)', () => {
      const code = generateDiscountCode();
      expect(code).toHaveLength(8);
    });

    test('debe generar solo caracteres alfanuméricos mayúsculas', () => {
      const code = generateDiscountCode(20);
      expect(code).toMatch(/^[A-Z0-9]+$/);
    });

    test('debe generar códigos diferentes', () => {
      const code1 = generateDiscountCode();
      const code2 = generateDiscountCode();
      
      // Altamente improbable que sean iguales
      expect(code1).not.toBe(code2);
    });

    test('debe generar código de longitud 1', () => {
      const code = generateDiscountCode(1);
      expect(code).toHaveLength(1);
    });
  });
});