# Parcial de QA - Toolshop

**Integrantes:** Juan Diego Cano Moncada
Stiven Velasquez Soto

---

## Bloque 1:

### Pregunta 1: Tipos de prueba

El cambio modifica la lógica de negocio del carrito de compras, se realizarán distintos tipos de pruebas usando la piramide de Cohn, empezando con las pruebas unitarias, más rápidas y significativas e ir subiendo a pruebas más concretas que requieren más tiempo de ejecutar.

#### Orden de ejecución de pruebas:

1. **Pruebas Unitarias**
   - **Se valida:** Las funciones responsables de sumar subtotales, aplicar descuentos y redondear decimales.
   - **Por qué?:** Al ser pruebas aisladas que evalúan cada método individual sin tener en cuenta conexiones, tiempos y carga de datos, es un buen comienzo para encontrar posibles errores.

2. **Pruebas Funcionales y Pruebas API**
   - **Se valida:**
     - *Pruebas API:* Validar los endpoints REST del carrito verificando los códigos de respuesta HTTP, la estructura del JSON y que el campo del total calculado devuelva el valor exacto.
     - *Pruebas Funcionales:* Validar las reglas de negocio del cálculo del total frente a los requisitos (agregar, actualizar cantidades, eliminar ítems y aplicar reglas de precio) comparando el resultado esperado contra el real.
   - **Por qué?:** Permiten validar la lógica del backend y las reglas de negocio directamente, detectando errores de cálculo o datos vacíos/erróneos en las respuestas antes de depender de la interfaz gráfica.

3. **Pruebas de Integración**
   - **Se valida:** La comunicación correcta entre el módulo del carrito, el catálogo de productos, el módulo de descuentos y la base de datos.
   - **Por qué?:** Garantizan que los distintos módulos del sistema trabajen correctamente juntos y que no existan fallos en las interfaces internas ni pérdida de precisión al leer precios unitarios o guardar el total calculado en la base de datos.

4. **Pruebas de Humo y Pruebas E2E**
   - **Se valida:**
     - *Pruebas de humo:* Verificar rápidamente que la aplicación carga tras el despliegue, permite iniciar sesión y no presenta errores críticos en los flujos básicos.
     - *Pruebas E2E:* Simular el flujo completo del usuario de principio a fin (iniciar sesión, buscar producto, agregar al carrito, modificar cantidades, verificar el total en pantalla y confirmar la compra).
   - **Por qué?:** La *prueba de humo* confirma que el entorno es estable para continuar probando, mientras que la prueba E2E valida que todo el sistema integrado funcione correctamente de extremo a extremo desde la perspectiva real del usuario antes de salir a producción.

5. **Pruebas de Aceptación**
   - **Se valida:** Escenarios reales ejecutados con base en los criterios de aceptación definidos.
   - **Por qué?:** Constituyen la validación final antes de liberar a producción, confirmando que el cálculo del carrito cumple con las expectativas del negocio y del cliente final.

---

### Pregunta 2:

1. **Orden de letras impresas al ejecutar solo el test `"ver catálogo"`:**
   `C` -> `E` -> `D`

2. **¿Se imprime la letra `A` en el test `"ver catálogo"`? Justificación:**
   No, en Playwright, las fixtures personalizadas sin `{ auto: true }` solo se inicializan cuando un test las solicita explícitamente en sus parámetros. Como `"ver catálogo"` únicamente solicita `{ page }`, Playwright nunca instancia el fixture `user`, por lo que ni `A` ni `B` se ejecutan.

3. **Ningún test pide el fixture `logger`. ¿Se ejecuta de todas formas? Justificación:**
   Si, al estar definido con `{ auto: true }`, Playwright ejecuta automáticamente la fase de preparación de `logger` al inicio de cada test y su fase de limpieza al finalizar cada test, sin importar si el test lo declara en sus argumentos.

4. **Problema al ejecutar en paralelo con 4 workers cuando otros tests cambian la contraseña:**
   - **Problema:** El fixture `user` devuelve credenciales estáticas compartidas (`qa@tienda.com` / `Clave123*`). Con 4 *workers* en paralelo, si un test cambia la contraseña de esa cuenta mientras otro *worker* intenta iniciar sesión con la clave original, se producen fallos impredecibles.
   - **Línea responsable:**
     
     await use({ email: 'qa@tienda.com', password: 'Clave123*' });
     
   - **Solución:** Aislar los datos de prueba generando un usuario único por ejecución dentro del fixture `user` usando un identificador dinámico como `Date.now()`, creándolo antes de `use(...)` y eliminándolo en la fase de limpieza (`B`).