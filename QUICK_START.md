# Guía Rápida de Ejecución en Visual Studio Code

## 🚀 Configuración Inicial

### 1. Abrir el Proyecto en VS Code

```bash
# Opción 1: Desde la terminal
cd jest-testing-suite
code .

# Opción 2: Desde VS Code
File > Open Folder > Seleccionar jest-testing-suite
```

### 2. Instalar Dependencias

**Terminal integrada** (Ctrl + ` o View > Terminal):

```bash
npm install
```

Si encuentras problemas de red, los archivos ya están configurados y puedes continuar.

### 3. Instalar Extensiones Recomendadas

VS Code mostrará una notificación para instalar extensiones recomendadas:
- Jest (orta.vscode-jest)
- Jest Runner (firsttris.vscode-jest-runner)

O instalar manualmente:
1. Ctrl+Shift+X (Ver extensiones)
2. Buscar "Jest"
3. Instalar las extensiones recomendadas

## ▶️ Ejecutar Tests

### Método 1: Terminal Integrada (Recomendado para empezar)

```bash
# Abrir terminal: Ctrl + `

# Ejecutar todos los tests
npm test

# Ejecutar en modo watch (observa cambios)
npm run test:watch

# Ejecutar con cobertura
npm run test:coverage

# Ejecutar con información detallada
npm run test:verbose
```

### Método 2: Debug de VS Code (F5)

1. **Ir a la vista de Debug**: Ctrl+Shift+D
2. **Seleccionar configuración** en el dropdown:
   - "Jest: Run All Tests" - Ejecuta todos los tests
   - "Jest: Run Current File" - Ejecuta solo el archivo actual
   - "Jest: Run with Coverage" - Ejecuta con cobertura
   - "Jest: Watch Mode" - Modo observador
3. **Presionar F5** o click en el botón verde "Start Debugging"

### Método 3: Jest Runner Extension

Una vez instalada la extensión Jest Runner:

1. **Abrir un archivo de test** (ej: `ShoppingCart.test.js`)
2. Verás botones "Run" y "Debug" sobre cada test
3. **Click en "Run"** para ejecutar un test específico
4. **Click en "Debug"** para depurar con breakpoints

### Método 4: Menú Contextual

1. **Click derecho en un archivo de test**
2. Seleccionar:
   - "Run Jest" - Ejecutar tests del archivo
   - "Debug Jest" - Depurar tests del archivo

## 🐛 Debugging (Depuración)

### Usando Breakpoints

1. **Abrir archivo de test o código** (ej: `ShoppingCart.js`)
2. **Click en el margen izquierdo** (número de línea) para agregar breakpoint
3. **Presionar F5** y seleccionar "Jest: Run Current File"
4. El código se pausará en el breakpoint

### Comandos durante Debug

- **F5**: Continuar
- **F10**: Step Over (siguiente línea)
- **F11**: Step Into (entrar en función)
- **Shift+F11**: Step Out (salir de función)
- **Shift+F5**: Detener debug

### Panel de Variables

Durante el debug, puedes:
- Ver valores de variables
- Evaluar expresiones en "Debug Console"
- Inspeccionar el call stack

## 📊 Ver Resultados

### En la Terminal

Los resultados se muestran directamente con:
- ✓ Tests pasados en verde
- ✗ Tests fallados en rojo
- Resumen al final

### Cobertura de Código

```bash
# Generar reporte
npm run test:coverage

# Ver reporte HTML
# Se genera en: coverage/lcov-report/index.html
# Abrirlo en navegador (click derecho > Open with Live Server)
```

### Output Panel de Jest Extension

Si tienes Jest extension instalada:
1. Ver > Output (Ctrl+Shift+U)
2. Seleccionar "Jest" en el dropdown
3. Ver output en tiempo real

## 📝 Archivos de Test

### Tests del Carrito de Compras
```
src/__tests__/ShoppingCart.test.js
```

Incluye 10 suites de tests:
1. Funciones Puras de Cálculo
2. Validación de Datos
3. Transformación de Objetos
4. Mocks y Spies - Validación de Stock
5. Sistema de Descuentos con Mocks
6. Testing Asíncrono - Promesas y Async/Await
7. Testing con Timers
8. Manejo de Errores Asíncronos
9. Tests de Integración
10. Tests de Edge Cases

### Tests de Funciones de Utilidad
```
src/__tests__/helpers.test.js
```

Incluye tests para:
- Formateo de moneda
- Cálculos de precio promedio
- Agrupación por categoría
- Cálculo de envío
- Validación de email
- Validación de tarjeta de crédito
- Y más...

## ⌨️ Atajos de Teclado Útiles

### VS Code
- `Ctrl + `` `: Abrir/cerrar terminal
- `Ctrl + Shift + D`: Vista de Debug
- `Ctrl + Shift + E`: Explorador de archivos
- `F5`: Iniciar debugging
- `Ctrl + F5`: Ejecutar sin debugging
- `Ctrl + Shift + P`: Command Palette

### Durante Tests
- En watch mode, presiona:
  - `a`: Ejecutar todos los tests
  - `f`: Ejecutar solo tests fallados
  - `p`: Filtrar por nombre de archivo
  - `t`: Filtrar por nombre de test
  - `q`: Salir

## 🎯 Ejemplos de Ejecución

### Ejecutar Test Específico

```bash
# Por nombre de archivo
npm test ShoppingCart.test.js

# Por patrón
npm test -- --testNamePattern="debe calcular"
```

### Ejecutar Suite Específica

```bash
npm test -- --testNamePattern="Funciones Puras"
```

### Ejecutar con Verbose

```bash
npm test -- --verbose
```

### Actualizar Snapshots

```bash
npm test -- -u
```

## 🔍 Troubleshooting

### Error: Cannot find module 'jest'

```bash
# Instalar dependencias
npm install
```

### Tests no se ejecutan

```bash
# Limpiar cache de Jest
npm test -- --clearCache

# O manualmente
rm -rf node_modules/.cache/jest
```

### Problemas con ES6 modules

Verificar que existe `babel.config.json`:
```json
{
  "presets": [
    ["@babel/preset-env", {
      "targets": { "node": "current" }
    }]
  ]
}
```

### Debugging no funciona

1. Verificar `.vscode/launch.json` existe
2. Recargar VS Code: Ctrl+Shift+P > "Reload Window"

## 📚 Recursos de Aprendizaje

### Dentro del Código

Todos los archivos están documentados con JSDoc:
- `src/ShoppingCart.js` - Implementación principal
- `src/Product.js` - Modelo de producto
- `src/services/` - Servicios de inventario y descuentos
- `src/utils/helpers.js` - Funciones de utilidad

### Explorar Tests

Lee los tests para entender:
- Cómo estructurar tests
- Uso de mocks y spies
- Testing asíncrono
- Mejores prácticas

## ✅ Checklist de Verificación

Antes de ejecutar:
- [ ] Node.js instalado (`node --version`)
- [ ] npm instalado (`npm --version`)
- [ ] Dependencias instaladas (`npm install`)
- [ ] VS Code abierto en el directorio correcto
- [ ] Terminal funcionando (Ctrl + `)

## 🎓 Próximos Pasos

1. **Explorar los tests existentes**: Lee `ShoppingCart.test.js`
2. **Ejecutar todos los tests**: `npm test`
3. **Modificar un test**: Cambia un valor esperado y ve qué pasa
4. **Agregar un nuevo test**: Sigue el patrón TDD
5. **Ver cobertura**: `npm run test:coverage`
6. **Experimentar con mocks**: Modifica los spies en los tests
7. **Practicar debugging**: Agrega breakpoints y explora

## 💡 Tips Profesionales

1. **Usa watch mode durante desarrollo**: `npm run test:watch`
2. **Escribe el test primero** (TDD): Red → Green → Refactor
3. **Un assert por test** cuando sea posible
4. **Nombres descriptivos**: "debe hacer X cuando Y"
5. **Organiza en describe blocks**: Agrupa tests relacionados
6. **Mock dependencias externas**: Mantén tests aislados
7. **Test edge cases**: Valores límite, null, undefined, arrays vacíos

---

**¿Listo para empezar? Ejecuta `npm test` y observa la magia! ✨**