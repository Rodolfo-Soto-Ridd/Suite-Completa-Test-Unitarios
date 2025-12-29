# Suite Completa de Tests Unitarios con Jest

## 📋 Descripción

Suite completa de tests unitarios implementada con Jest y metodología TDD (Test-Driven Development) para un sistema de carrito de compras. Incluye tests para funciones puras, validación, mocks, spies y testing asíncrono.

## 🎯 Características

- ✅ **Configuración completa de Jest** con cobertura de código
- ✅ **TDD (Test-Driven Development)** - Tests escritos primero
- ✅ **Tests unitarios** para funciones puras de cálculo
- ✅ **Validación de datos** completa
- ✅ **Transformación de objetos** (JSON serialization)
- ✅ **Mocks y Spies** para servicios externos
- ✅ **Testing asíncrono** (Promises, async/await)
- ✅ **Manejo de timers** con Jest
- ✅ **Tests de integración** end-to-end
- ✅ **Coverage mínimo**: 80% en todas las métricas

## 📦 Instalación

### Requisitos Previos

- Node.js 14.x o superior
- npm 6.x o superior

### Paso 1: Instalar Dependencias

```bash
# Clonar o descargar el proyecto
cd jest-testing-suite

# Instalar Jest y dependencias
npm install --save-dev jest @babel/core @babel/preset-env babel-jest
```

### Paso 2: Verificar Configuración

El proyecto ya incluye:
- ✅ `package.json` con scripts configurados
- ✅ `jest.config.js` con configuración de Jest
- ✅ `babel.config.json` para soporte ES6 modules

## 🚀 Uso

### Ejecutar Todos los Tests

```bash
npm test
```

### Ejecutar Tests en Modo Watch (desarrollo)

```bash
npm run test:watch
```

### Generar Reporte de Cobertura

```bash
npm run test:coverage
```

### Ejecutar Tests con Información Detallada

```bash
npm run test:verbose
```

## 📁 Estructura del Proyecto

```
jest-testing-suite/
├── src/
│   ├── __tests__/           # Tests unitarios
│   │   ├── ShoppingCart.test.js
│   │   └── helpers.test.js
│   ├── services/            # Servicios externos
│   │   ├── InventoryService.js
│   │   └── DiscountService.js
│   ├── utils/               # Funciones de utilidad
│   │   └── helpers.js
│   ├── Product.js           # Modelo de producto
│   └── ShoppingCart.js      # Carrito de compras
├── coverage/                # Reportes de cobertura (generado)
├── babel.config.json        # Configuración de Babel
├── jest.config.js           # Configuración de Jest
├── package.json
└── README.md
```

## 🧪 Suite de Tests

### 1. Tests de Funciones Puras

```javascript
// Cálculo de subtotales, totales e impuestos
test('debe calcular el subtotal correctamente', () => {
  cart.addItem(new Product('P001', 'Laptop', 1000, 2));
  expect(cart.getSubtotal()).toBe(2000);
});
```

### 2. Tests de Validación

```javascript
// Validación de datos de entrada
test('debe validar que el precio sea positivo', () => {
  expect(() => {
    new Product('P001', 'Producto', -100, 1);
  }).toThrow('El precio debe ser mayor a 0');
});
```

### 3. Tests de Transformación

```javascript
// Serialización y deserialización
test('debe transformar el carrito a formato JSON', () => {
  const json = cart.toJSON();
  expect(json).toHaveProperty('items');
  expect(json).toHaveProperty('subtotal');
});
```

### 4. Tests con Mocks y Spies

```javascript
// Mock de servicios externos
test('debe verificar stock antes de agregar producto', async () => {
  const checkStockSpy = jest.spyOn(inventoryService, 'checkStock')
    .mockResolvedValue(true);
  
  await cart.addItemWithValidation(product);
  expect(checkStockSpy).toHaveBeenCalledWith('P001', 2);
});
```

### 5. Tests Asíncronos

```javascript
// Testing de promesas y async/await
test('debe procesar checkout de forma asíncrona', async () => {
  const result = await cart.checkout();
  expect(result.success).toBe(true);
});
```

### 6. Tests con Timers

```javascript
// Control de tiempo con Jest
test('debe expirar carrito después de 30 minutos', () => {
  jest.useFakeTimers();
  cart.addItem(product);
  
  jest.advanceTimersByTime(30 * 60 * 1000);
  
  expect(cart.isExpired()).toBe(true);
  jest.useRealTimers();
});
```

## 🎓 Ejercicio Implementado

### Sistema de Carrito de Compras

El ejercicio implementa un sistema completo con:

#### Características Principales:

1. **Gestión de Productos**
   - Agregar productos al carrito
   - Actualizar cantidades
   - Remover productos
   - Validación de datos

2. **Cálculos Financieros**
   - Subtotal
   - Impuestos
   - Descuentos (por código y por cantidad)
   - Total final

3. **Validación de Stock**
   - Verificación asíncrona de inventario
   - Actualización de stock después de compra
   - Manejo de stock insuficiente

4. **Sistema de Descuentos**
   - Códigos promocionales
   - Descuentos por cantidad (3x2)
   - Descuentos acumulables

5. **Proceso de Checkout**
   - Validación completa
   - Procesamiento de pago
   - Generación de orden

6. **Características Avanzadas**
   - Expiración de carrito por inactividad
   - Serialización/Deserialización JSON
   - Manejo de errores asíncronos
   - Reintentos automáticos

## 📊 Cobertura de Código

La configuración requiere un mínimo de **80%** en:
- Branches (ramificaciones)
- Functions (funciones)
- Lines (líneas)
- Statements (declaraciones)

Ver reporte detallado:
```bash
npm run test:coverage
```

Los reportes se generan en `coverage/`:
- `coverage/lcov-report/index.html` - Reporte HTML visual
- `coverage/lcov.info` - Formato LCOV
- Terminal - Resumen en texto

## 🔧 Configuración de Jest

### jest.config.js

```javascript
export default {
  testEnvironment: 'node',
  transform: {
    '^.+\\.js$': 'babel-jest',
  },
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80
    }
  },
  verbose: true,
  clearMocks: true,
  restoreMocks: true
};
```

## 💡 Conceptos Clave Implementados

### TDD (Test-Driven Development)

1. ✅ **Red**: Escribir test que falla
2. ✅ **Green**: Implementar código mínimo para pasar
3. ✅ **Refactor**: Mejorar código manteniendo tests

### Mocks y Spies

- **Mock**: Reemplaza implementación completa
- **Spy**: Espía llamadas sin cambiar implementación
- **Stub**: Retorna valores predefinidos

### Testing Asíncrono

- Promises con `.resolves` / `.rejects`
- Async/Await con try/catch
- Timeouts y delays
- Reintentos y manejo de errores

## 📝 Ejemplos de Uso en Visual Studio Code

### 1. Abrir el Proyecto

```bash
code jest-testing-suite
```

### 2. Instalar Extensiones Recomendadas

- **Jest** (Orta.vscode-jest)
- **Jest Runner** (firsttris.vscode-jest-runner)

### 3. Ejecutar Tests desde VS Code

#### Opción 1: Terminal Integrada
```bash
Ctrl + ` (abrir terminal)
npm test
```

#### Opción 2: Debug de Tests
1. Abrir archivo de test
2. Click en "Debug" sobre cada test
3. O presionar F5 con configuración de Jest

#### Opción 3: Extension Jest Runner
1. Click derecho en el test
2. Seleccionar "Run Jest" o "Debug Jest"

### 4. Ver Cobertura en VS Code

```bash
npm run test:coverage
# Abrir coverage/lcov-report/index.html en navegador
```

## 🐛 Debugging

### Configuración de VS Code (.vscode/launch.json)

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "launch",
      "name": "Jest All Tests",
      "program": "${workspaceFolder}/node_modules/.bin/jest",
      "args": ["--runInBand"],
      "console": "integratedTerminal",
      "internalConsoleOptions": "neverOpen"
    },
    {
      "type": "node",
      "request": "launch",
      "name": "Jest Current File",
      "program": "${workspaceFolder}/node_modules/.bin/jest",
      "args": ["${fileBasename}", "--runInBand"],
      "console": "integratedTerminal",
      "internalConsoleOptions": "neverOpen"
    }
  ]
}
```

## 🎯 Checklist de Implementación

- [x] Configurar Jest y Babel
- [x] Crear estructura de proyecto
- [x] Implementar modelo Product con validación
- [x] Escribir tests para Product (TDD)
- [x] Implementar ShoppingCart básico
- [x] Escribir tests para cálculos puros
- [x] Implementar InventoryService
- [x] Escribir tests con mocks para inventario
- [x] Implementar DiscountService
- [x] Escribir tests para descuentos
- [x] Implementar testing asíncrono
- [x] Implementar manejo de timers
- [x] Implementar tests de integración
- [x] Alcanzar 80% de cobertura
- [x] Documentar todo el código

## 📚 Recursos Adicionales

- [Jest Documentation](https://jestjs.io/)
- [Testing Best Practices](https://testingjavascript.com/)
- [TDD by Example](https://www.amazon.com/Test-Driven-Development-Kent-Beck/dp/0321146530)

## 🤝 Contribuir

Para agregar nuevos tests:

1. Crear archivo `.test.js` en `src/__tests__/`
2. Escribir tests siguiendo TDD
3. Ejecutar `npm test` para validar
4. Verificar cobertura con `npm run test:coverage`

## 📄 Licencia

MIT

## 👨‍💻 Autor

Suite de testing creada para fines educativos y demostración de TDD con Jest.

---

**¡Happy Testing! 🧪✨**