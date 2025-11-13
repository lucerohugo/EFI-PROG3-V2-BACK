# 🌱 Script de Seed - Sistema de Gestión Hotelera

Script automatizado para poblar la base de datos con datos de prueba realistas usando **Faker.js**.

---

## 📦 **Instalación**

El paquete `@faker-js/faker` ya está instalado. Si necesitas reinstalar:

```bash
npm install @faker-js/faker
```

---

## 🚀 **Uso**

### **1. Solo Insertar Datos (sin borrar)**

```bash
npm run seed
```

- ✅ Inserta datos nuevos **sin eliminar** los existentes
- ✅ Útil para agregar más registros de prueba
- ⚠️ Puede fallar si hay conflictos de claves únicas (emails duplicados)

### **2. Limpiar e Insertar (RESET completo)**

```bash
npm run reseed
```

- 🔄 **Borra TODOS los datos** de las tablas (excepto `SequelizeMeta`)
- ✅ Inserta datos nuevos desde cero
- ✅ Reinicia los IDs automáticos (AUTO_INCREMENT)
- ⚠️ **CUIDADO:** Esta operación es **irreversible**

---

## 📊 **Datos Generados**

### **Usuarios (20 registros)**

| Rol | Cantidad | Email de ejemplo | Password |
|-----|----------|------------------|----------|
| Admin | 1 | `admin@hotel.com` | `admin123` |
| Empleado | 2 | Faker generado | `empleado123` |
| Cliente | 17 | Faker generado | `cliente123` |

**Características:**
- ✅ Emails únicos validados
- ✅ DNI argentino (8 dígitos)
- ✅ Teléfono formato argentino: `+54 9 351 1234567`
- ✅ Passwords hasheados con **bcrypt** (10 rounds)
- ✅ 95% usuarios activos (`is_active: true`)

### **Habitaciones (20 registros)**

| Tipo | Cantidad | Rango de Precio/Noche | Imagen |
|------|----------|----------------------|---------|
| Individual | ~7 | $5,000 - $8,000 | Unsplash |
| Doble | ~7 | $8,000 - $12,000 | Unsplash |
| Suite | ~6 | $15,000 - $25,000 | Unsplash |

**Características:**
- ✅ Números de habitación: 101 - 120
- ✅ 80% disponibles (`disponible: true`)
- ✅ Precios aleatorios dentro de rangos realistas
- ✅ Imágenes de Unsplash (URLs válidas)

### **Reservas (15-25 registros)**

**Características:**
- ✅ Fechas válidas: `fecha_inicio < fecha_fin`
- ✅ **Sin solapamientos** en la misma habitación
- ✅ Duración: 2-10 noches
- ✅ Total calculado automáticamente: `precio_noche × noches`
- ✅ Estados: 85% confirmadas, 15% canceladas
- ✅ Solo asignadas a clientes activos

---

## 🔧 **Funcionamiento Interno**

### **Orden de Inserción**

1. **Usuarios** (sin dependencias)
2. **Habitaciones** (sin dependencias)
3. **Reservas** (depende de Usuarios y Habitaciones)

### **Truncate con Seguridad**

```sql
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE Reservas;
ALTER TABLE Reservas AUTO_INCREMENT = 1;
SET FOREIGN_KEY_CHECKS = 1;
```

- Desactiva temporalmente las foreign keys
- Trunca la tabla (más rápido que DELETE)
- Reinicia el contador AUTO_INCREMENT
- Reactiva las foreign keys

### **Transacciones**

```javascript
const transaction = await sequelize.transaction();

try {
  // Insertar datos...
  await transaction.commit();
} catch (error) {
  await transaction.rollback();
}
```

- ✅ **Atomicidad:** Todo o nada
- ✅ **Rollback automático** si hay error
- ✅ Base de datos sin cambios en caso de fallo

### **Validación de Solapamientos**

El script verifica que no haya dos reservas en la misma habitación con fechas solapadas:

```javascript
function rangosSeSolapan(inicio1, fin1, inicio2, fin2) {
  return inicio1 < fin2 && inicio2 < fin1;
}
```

Si detecta solapamiento, reintenta con otra habitación/fecha.

---

## 📋 **Ejemplo de Salida**

```
==================================================
🌱 SEED - Sistema de Gestión Hotelera
==================================================
Modo: 🔄 RESET (borrar + insertar)
==================================================

🗑️  Limpiando base de datos...
   ✓ Reservas limpiada
   ✓ Habitaciones limpiada
   ✓ Usuarios limpiada

✅ Limpieza completada

📦 Insertando datos...

👥 Insertando usuarios...
   ✓ 20 usuarios insertados
     - 1 admin
     - 2 empleados
     - 17 clientes

🏨 Insertando habitaciones...
   ✓ 20 habitaciones insertadas
     - 7 individual
     - 7 doble
     - 6 suite

📅 Insertando reservas...
   ✓ 17 reservas insertadas
     - 13 confirmadas
     - 4 canceladas
     - Sin solapamientos detectados

==================================================
✅ SEED COMPLETADO EXITOSAMENTE
==================================================

📊 RESUMEN:
   Usuarios:      20 registros
   Habitaciones:  20 registros
   Reservas:      17 registros
   
   TOTAL:         57 registros

⏱️  Tiempo de ejecución: 1.52s
==================================================

💡 CREDENCIALES DE ACCESO:

   Admin:
   📧 Email:    admin@hotel.com
   🔑 Password: admin123

   Empleados y Clientes:
   🔑 Password: empleado123 / cliente123
==================================================
```

---

## ⚠️ **Consideraciones Importantes**

### **Modo RESET (`npm run reseed`)**

- ⚠️ **Borra TODOS los datos** de las tablas
- ⚠️ **No se puede deshacer**
- ✅ Útil para desarrollo y testing
- ❌ **NUNCA ejecutar en producción**

### **Modo SEED (`npm run seed`)**

- ✅ Seguro: no borra datos existentes
- ⚠️ Puede fallar si hay conflictos de emails
- ✅ Útil para agregar más datos de prueba

### **Hooks de Sequelize**

El script respeta los hooks definidos en los modelos:

```javascript
// Modelo Usuario: hook beforeCreate
Usuario.beforeCreate(async (user) => {
  user.password = await bcrypt.hash(user.password, 10);
});
```

Para evitar doble hash, el script hashea manualmente antes de `bulkCreate`.

---

## 🐛 **Troubleshooting**

### **Error: "Cannot truncate a table referenced in a foreign key constraint"**

**Solución:** El script maneja esto con `SET FOREIGN_KEY_CHECKS = 0`. Si persiste, verifica permisos de usuario MySQL.

### **Error: "Validation error: email must be unique"**

**Solución:** Usa `npm run reseed` en lugar de `npm run seed` para limpiar emails duplicados.

### **Pocas reservas generadas**

Es normal. El algoritmo evita solapamientos, por lo que puede generar entre 15-25 reservas (no siempre 25 si hay conflictos).

---

## 📝 **Modificar el Script**

### **Cambiar cantidad de registros**

Edita `/scripts/seed.js`:

```javascript
// Línea ~170: Usuarios
for (let i = 0; i < 30; i++) { // Cambiar de 17 a 30 clientes
  // ...
}

// Línea ~220: Habitaciones
for (let i = 0; i < 50; i++) { // Cambiar de 20 a 50 habitaciones
  // ...
}

// Línea ~290: Reservas
const cantidadReservas = faker.number.int({ min: 50, max: 100 });
```

### **Agregar nuevas tablas**

1. Agrega el generador en `/scripts/seed.js`
2. Impórtalo: `const { NuevoModelo } = require('../models')`
3. Llama la función en orden de dependencias
4. Agrega al resumen final

---

## 🧪 **Testing**

### **Verificar datos insertados**

```sql
-- Contar registros
SELECT 'Usuarios' as tabla, COUNT(*) as total FROM Usuarios
UNION ALL
SELECT 'Habitaciones', COUNT(*) FROM Habitaciones
UNION ALL
SELECT 'Reservas', COUNT(*) FROM Reservas;

-- Ver admin
SELECT * FROM Usuarios WHERE rol = 'admin';

-- Ver reservas con joins
SELECT 
  r.id,
  u.nombre as cliente,
  h.numero_habitacion,
  r.fecha_inicio,
  r.fecha_fin,
  r.total,
  r.estado
FROM Reservas r
JOIN Usuarios u ON r.id_cliente = u.id
JOIN Habitaciones h ON r.id_habitacion = h.id
ORDER BY r.fecha_inicio;
```

---

## 📚 **Recursos**

- [Faker.js Docs](https://fakerjs.dev/)
- [Sequelize Transactions](https://sequelize.org/docs/v6/other-topics/transactions/)
- [bcrypt Docs](https://www.npmjs.com/package/bcrypt)

---

**Última actualización:** 12 de noviembre de 2025
