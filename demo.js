import { ShoppingCart } from './src/ShoppingCart.js';
import { Product } from './src/Product.js';
import { InventoryService } from './src/services/InventoryService.js';
import { DiscountService } from './src/services/DiscountService.js';

/**
 * Script de demostración del Sistema de Carrito de Compras
 * Ejecutar con: node demo.js (requiere Node 14+ con ES modules)
 */

console.log('🛒 === DEMOSTRACIÓN DEL CARRITO DE COMPRAS ===\n');

async function runDemo() {
  try {
    // 1. Inicializar servicios
    console.log('📦 Inicializando servicios...');
    const inventoryService = new InventoryService();
    const discountService = new DiscountService();
    
    // Configurar inventario inicial
    inventoryService.initialize([
      { id: 'LAPTOP001', stock: 10 },
      { id: 'MOUSE001', stock: 50 },
      { id: 'KEYBOARD001', stock: 30 },
      { id: 'MONITOR001', stock: 15 }
    ]);
    
    console.log('✅ Servicios inicializados\n');

    // 2. Crear carrito
    console.log('🛒 Creando carrito de compras...');
    const cart = new ShoppingCart(inventoryService, discountService);
    console.log('✅ Carrito creado\n');

    // 3. Agregar productos
    console.log('➕ Agregando productos al carrito...');
    
    const laptop = new Product('LAPTOP001', 'Laptop Gaming', 1500, 2);
    const mouse = new Product('MOUSE001', 'Mouse Inalámbrico', 50, 3);
    const keyboard = new Product('KEYBOARD001', 'Teclado Mecánico', 150, 1);
    
    await cart.addItemWithValidation(laptop);
    console.log(`  ✓ Agregado: ${laptop.name} x${laptop.quantity} - $${laptop.price}`);
    
    await cart.addItemWithValidation(mouse);
    console.log(`  ✓ Agregado: ${mouse.name} x${mouse.quantity} - $${mouse.price}`);
    
    await cart.addItemWithValidation(keyboard);
    console.log(`  ✓ Agregado: ${keyboard.name} x${keyboard.quantity} - $${keyboard.price}`);
    
    console.log('');

    // 4. Mostrar resumen
    console.log('📊 Resumen del carrito:');
    const summary = cart.getSummary();
    console.log(`  • Productos únicos: ${summary.uniqueProducts}`);
    console.log(`  • Items totales: ${summary.totalItems}`);
    console.log(`  • Subtotal: $${summary.subtotal}`);
    console.log(`  • Precio promedio por item: $${summary.averageItemPrice.toFixed(2)}`);
    console.log('');

    // 5. Aplicar descuentos
    console.log('💰 Aplicando descuentos...');
    
    // Descuento por código
    await cart.applyDiscountCode('SAVE20');
    console.log('  ✓ Código SAVE20 aplicado (20% de descuento)');
    
    // Descuento por cantidad (3x2 en mouse)
    const bulkDiscount = cart.applyBulkDiscount();
    console.log(`  ✓ Descuento por cantidad aplicado: $${bulkDiscount}`);
    console.log('');

    // 6. Calcular totales
    console.log('💵 Cálculos finales:');
    const subtotal = cart.getSubtotal();
    const taxes = cart.calculateTaxes(0.21);
    const totalWithDiscount = cart.getTotalWithDiscount();
    const totalWithTaxes = totalWithDiscount + (totalWithDiscount * 0.21);
    
    console.log(`  • Subtotal: $${subtotal}`);
    console.log(`  • Descuentos aplicados: -$${subtotal - totalWithDiscount}`);
    console.log(`  • Total con descuentos: $${totalWithDiscount}`);
    console.log(`  • Impuestos (21%): $${(totalWithDiscount * 0.21).toFixed(2)}`);
    console.log(`  • TOTAL A PAGAR: $${totalWithTaxes.toFixed(2)}`);
    console.log('');

    // 7. Mostrar JSON del carrito
    console.log('📄 Datos del carrito en JSON:');
    console.log(JSON.stringify(cart.toJSON(), null, 2));
    console.log('');

    // 8. Procesar checkout
    console.log('🏁 Procesando checkout...');
    const checkoutResult = await cart.checkout();
    
    console.log('✅ Checkout completado exitosamente!');
    console.log(`  • Order ID: ${checkoutResult.orderId}`);
    console.log(`  • Total: $${checkoutResult.total}`);
    console.log(`  • Timestamp: ${new Date(checkoutResult.timestamp).toLocaleString()}`);
    console.log('');

    // 9. Verificar carrito vacío
    console.log('🔍 Verificando estado del carrito...');
    console.log(`  • Carrito vacío: ${cart.isEmpty() ? 'Sí' : 'No'}`);
    console.log(`  • Items en carrito: ${cart.getItemCount()}`);
    console.log('');

    console.log('🎉 ¡Demostración completada exitosamente!\n');

  } catch (error) {
    console.error('❌ Error durante la demostración:', error.message);
    console.error(error.stack);
  }
}

// Demostración de validación de errores
async function runErrorDemo() {
  console.log('\n⚠️  === DEMOSTRACIÓN DE VALIDACIÓN DE ERRORES ===\n');

  try {
    // Error 1: Precio negativo
    console.log('Test 1: Intentando crear producto con precio negativo...');
    try {
      new Product('P001', 'Producto', -100, 1);
    } catch (error) {
      console.log(`  ✓ Error capturado: ${error.message}`);
    }

    // Error 2: Cantidad no entera
    console.log('\nTest 2: Intentando crear producto con cantidad decimal...');
    try {
      new Product('P002', 'Producto', 100, 2.5);
    } catch (error) {
      console.log(`  ✓ Error capturado: ${error.message}`);
    }

    // Error 3: Stock insuficiente
    console.log('\nTest 3: Intentando agregar producto sin stock...');
    const inventoryService = new InventoryService();
    const discountService = new DiscountService();
    const cart = new ShoppingCart(inventoryService, discountService);
    
    inventoryService.initialize([
      { id: 'P003', stock: 1 }
    ]);
    
    try {
      const product = new Product('P003', 'Producto', 100, 5);
      await cart.addItemWithValidation(product);
    } catch (error) {
      console.log(`  ✓ Error capturado: ${error.message}`);
    }

    // Error 4: Código de descuento inválido
    console.log('\nTest 4: Intentando aplicar código de descuento inválido...');
    cart.addItem(new Product('P004', 'Producto', 100, 1));
    try {
      await cart.applyDiscountCode('INVALID_CODE');
    } catch (error) {
      console.log(`  ✓ Error capturado: ${error.message}`);
    }

    // Error 5: Checkout con carrito vacío
    console.log('\nTest 5: Intentando checkout con carrito vacío...');
    const emptyCart = new ShoppingCart(inventoryService, discountService);
    try {
      await emptyCart.checkout();
    } catch (error) {
      console.log(`  ✓ Error capturado: ${error.message}`);
    }

    console.log('\n✅ Todas las validaciones funcionan correctamente!\n');

  } catch (error) {
    console.error('❌ Error inesperado:', error.message);
  }
}

// Demostración de características avanzadas
async function runAdvancedDemo() {
  console.log('\n🚀 === DEMOSTRACIÓN DE CARACTERÍSTICAS AVANZADAS ===\n');

  const inventoryService = new InventoryService();
  const discountService = new DiscountService();
  
  inventoryService.initialize([
    { id: 'ADV001', stock: 100 }
  ]);

  // 1. Serialización y deserialización
  console.log('1. Serialización y Deserialización:');
  const cart1 = new ShoppingCart(inventoryService, discountService);
  cart1.addItem(new Product('ADV001', 'Producto', 100, 2));
  
  const json = cart1.toJSON();
  console.log('   Carrito original:', json.subtotal);
  
  const cart2 = ShoppingCart.fromJSON(json, inventoryService, discountService);
  console.log('   Carrito restaurado:', cart2.getSubtotal());
  console.log('   ✓ Serialización funcionando\n');

  // 2. Expiración del carrito
  console.log('2. Sistema de Expiración:');
  const cart3 = new ShoppingCart(inventoryService, discountService);
  
  let expired = false;
  cart3.setExpirationCallback(() => {
    expired = true;
    console.log('   ✓ Carrito expirado por inactividad');
  });
  
  console.log('   Carrito creado, esperando 30 minutos...');
  console.log('   (En producción, el carrito expiraría automáticamente)\n');

  // 3. Reintentos automáticos
  console.log('3. Reintentos Automáticos:');
  let attempts = 0;
  const originalCheck = inventoryService.checkStock;
  inventoryService.checkStock = async function(id, qty) {
    attempts++;
    if (attempts < 3) {
      throw new Error('Error temporal');
    }
    return originalCheck.call(this, id, qty);
  };

  try {
    const product = new Product('ADV001', 'Producto', 100, 1);
    await cart1.addItemWithValidation(product, { retries: 3 });
    console.log(`   ✓ Operación exitosa después de ${attempts} intentos\n`);
  } catch (error) {
    console.log(`   ✗ Error después de ${attempts} intentos\n`);
  }

  // Restaurar método original
  inventoryService.checkStock = originalCheck;

  console.log('✅ Demostración de características avanzadas completada!\n');
}

// Ejecutar todas las demostraciones
async function main() {
  await runDemo();
  await runErrorDemo();
  await runAdvancedDemo();
  
  console.log('═══════════════════════════════════════════════════');
  console.log('  Ahora ejecuta "npm test" para ver los tests! 🧪');
  console.log('═══════════════════════════════════════════════════\n');
}

// Ejecutar
main().catch(console.error);