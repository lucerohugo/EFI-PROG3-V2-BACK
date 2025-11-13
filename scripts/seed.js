/**
 * ============================================
 * SCRIPT DE SEED - Sistema de Gestión Hotelera
 * ============================================
 * 
 * Uso:
 *   npm run seed     -> Solo inserta datos (sin borrar)
 *   npm run reseed   -> Borra todo e inserta datos nuevos
 * 
 * Features:
 * - Usa transacciones para atomicidad
 * - Truncate con cascade y restart identity
 * - Faker para datos realistas
 * - Respeta hooks (bcrypt en passwords)
 * - Validaciones (fechas, solapamientos, FKs)
 * - Resumen final por tabla
 */

const { sequelize, Usuario, Habitacion, Reserva } = require('../models');
const { faker } = require('@faker-js/faker');
const bcrypt = require('bcrypt');

// Configuración
faker.locale = 'es';
const RESET_MODE = process.argv.includes('--reset');

// ============================================
// UTILIDADES
// ============================================

/**
 * Genera un DNI argentino válido (formato: 12.345.678)
 */
function generarDNI() {
  const numero = faker.number.int({ min: 10000000, max: 45000000 });
  return numero.toString();
}

/**
 * Genera un teléfono argentino (formato: +54 9 351 123-4567)
 */
function generarTelefono() {
  const codigo = faker.helpers.arrayElement(['351', '11', '261', '343', '341']);
  const numero = faker.number.int({ min: 1000000, max: 9999999 });
  return `+54 9 ${codigo} ${numero}`;
}

/**
 * Genera un rango de fechas válido para reservas (futuras, sin solapamiento)
 */
function generarRangoFechas(minDays = 1, maxDays = 14) {
  const inicio = faker.date.future({ years: 1 });
  const duracion = faker.number.int({ min: minDays, max: maxDays });
  const fin = new Date(inicio);
  fin.setDate(fin.getDate() + duracion);
  
  return {
    fecha_inicio: inicio.toISOString().split('T')[0],
    fecha_fin: fin.toISOString().split('T')[0],
    noches: duracion
  };
}

/**
 * Calcula el total de una reserva
 */
function calcularTotal(precioNoche, noches) {
  return (parseFloat(precioNoche) * noches).toFixed(2);
}

/**
 * Verifica si dos rangos de fechas se solapan
 */
function rangosSeSolapan(inicio1, fin1, inicio2, fin2) {
  const i1 = new Date(inicio1);
  const f1 = new Date(fin1);
  const i2 = new Date(inicio2);
  const f2 = new Date(fin2);
  return i1 < f2 && i2 < f1;
}

// ============================================
// LIMPIEZA DE DATOS
// ============================================

async function truncateAll(transaction) {
  console.log('\n🗑️  Limpiando base de datos...\n');
  
  // Orden inverso de dependencias: primero tablas dependientes, luego bases
  const tablas = ['Reservas', 'Habitaciones', 'Usuarios'];
  
  for (const tabla of tablas) {
    try {
      await sequelize.query(
        `SET FOREIGN_KEY_CHECKS = 0;`,
        { transaction }
      );
      
      await sequelize.query(
        `TRUNCATE TABLE ${tabla};`,
        { transaction }
      );
      
      await sequelize.query(
        `ALTER TABLE ${tabla} AUTO_INCREMENT = 1;`,
        { transaction }
      );
      
      await sequelize.query(
        `SET FOREIGN_KEY_CHECKS = 1;`,
        { transaction }
      );
      
      console.log(`   ✓ ${tabla} limpiada`);
    } catch (error) {
      console.error(`   ✗ Error al limpiar ${tabla}:`, error.message);
      throw error;
    }
  }
  
  console.log('\n✅ Limpieza completada\n');
}

// ============================================
// GENERADORES DE DATOS
// ============================================

/**
 * Genera usuarios (admin, empleados, clientes)
 */
async function seedUsuarios(transaction) {
  console.log('👥 Insertando usuarios...\n');
  
  const usuarios = [];
  const emailsUsados = new Set();
  
  // 1 Admin
  usuarios.push({
    nombre: 'Admin Emergencia',
    email: 'admin@hotel.com',
    edad: faker.number.int({ min: 30, max: 50 }),
    password: 'admin123', // Será hasheado por el hook
    documento_identidad: generarDNI(),
    telefono: generarTelefono(),
    rol: 'admin',
    is_active: true
  });
  emailsUsados.add('admin@hotel.com');
  
  // 2-3 Empleados
  for (let i = 0; i < 2; i++) {
    let email;
    do {
      email = faker.internet.email().toLowerCase();
    } while (emailsUsados.has(email));
    emailsUsados.add(email);
    
    usuarios.push({
      nombre: faker.person.fullName(),
      email,
      edad: faker.number.int({ min: 22, max: 45 }),
      password: 'empleado123',
      documento_identidad: generarDNI(),
      telefono: generarTelefono(),
      rol: 'empleado',
      is_active: true
    });
  }
  
  // 15-17 Clientes
  for (let i = 0; i < 17; i++) {
    let email;
    do {
      email = faker.internet.email().toLowerCase();
    } while (emailsUsados.has(email));
    emailsUsados.add(email);
    
    usuarios.push({
      nombre: faker.person.fullName(),
      email,
      edad: faker.number.int({ min: 18, max: 70 }),
      password: 'cliente123',
      documento_identidad: generarDNI(),
      telefono: generarTelefono(),
      rol: 'cliente',
      is_active: faker.datatype.boolean(0.95) // 95% activos
    });
  }
  
  // Hashear passwords manualmente antes de insertar (evitar hooks en bulkCreate)
  for (const usuario of usuarios) {
    usuario.password = await bcrypt.hash(usuario.password, 10);
  }
  
  const creados = await Usuario.bulkCreate(usuarios, { 
    transaction,
    validate: true 
  });
  
  console.log(`   ✓ ${creados.length} usuarios insertados`);
  console.log(`     - 1 admin`);
  console.log(`     - 2 empleados`);
  console.log(`     - ${creados.length - 3} clientes\n`);
  
  return creados;
}

/**
 * Genera habitaciones (varios tipos, precios, estados)
 */
async function seedHabitaciones(transaction) {
  console.log('🏨 Insertando habitaciones...\n');
  
  const habitaciones = [];
  const tipos = ['individual', 'doble', 'suite'];
  const precios = {
    individual: { min: 5000, max: 8000 },
    doble: { min: 8000, max: 12000 },
    suite: { min: 15000, max: 25000 }
  };
  
  const imagenes = {
    individual: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800',
    doble: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800',
    suite: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800'
  };
  
  let numeroHabitacion = 101;
  
  // Generar 20 habitaciones
  for (let i = 0; i < 20; i++) {
    const tipo = tipos[i % tipos.length];
    const precio = faker.number.int(precios[tipo]);
    
    habitaciones.push({
      numero_habitacion: numeroHabitacion++,
      tipo,
      precio_noche: precio,
      disponible: faker.datatype.boolean(0.8), // 80% disponibles
      url_imagen: imagenes[tipo]
    });
  }
  
  const creadas = await Habitacion.bulkCreate(habitaciones, { 
    transaction,
    validate: true 
  });
  
  const porTipo = habitaciones.reduce((acc, h) => {
    acc[h.tipo] = (acc[h.tipo] || 0) + 1;
    return acc;
  }, {});
  
  console.log(`   ✓ ${creadas.length} habitaciones insertadas`);
  Object.entries(porTipo).forEach(([tipo, cant]) => {
    console.log(`     - ${cant} ${tipo}`);
  });
  console.log('');
  
  return creadas;
}

/**
 * Genera reservas sin solapamientos en la misma habitación
 */
async function seedReservas(transaction, usuarios, habitaciones) {
  console.log('📅 Insertando reservas...\n');
  
  const reservas = [];
  const clientes = usuarios.filter(u => u.rol === 'cliente' && u.is_active);
  
  if (clientes.length === 0) {
    console.log('   ⚠️  No hay clientes activos, omitiendo reservas\n');
    return [];
  }
  
  // Mapa para rastrear reservas por habitación y evitar solapamientos
  const reservasPorHabitacion = new Map();
  
  // Generar entre 15-25 reservas
  const cantidadReservas = faker.number.int({ min: 15, max: 25 });
  let intentos = 0;
  const MAX_INTENTOS = cantidadReservas * 3;
  
  while (reservas.length < cantidadReservas && intentos < MAX_INTENTOS) {
    intentos++;
    
    const habitacion = faker.helpers.arrayElement(habitaciones);
    const cliente = faker.helpers.arrayElement(clientes);
    const { fecha_inicio, fecha_fin, noches } = generarRangoFechas(2, 10);
    
    // Verificar solapamiento
    const reservasHabitacion = reservasPorHabitacion.get(habitacion.id) || [];
    const haySolapamiento = reservasHabitacion.some(r => 
      rangosSeSolapan(fecha_inicio, fecha_fin, r.fecha_inicio, r.fecha_fin)
    );
    
    if (haySolapamiento) {
      continue; // Reintentar con otra habitación/fecha
    }
    
    const total = calcularTotal(habitacion.precio_noche, noches);
    const estado = faker.helpers.weightedArrayElement([
      { weight: 85, value: 'confirmada' },
      { weight: 15, value: 'cancelada' }
    ]);
    
    const reserva = {
      id_habitacion: habitacion.id,
      id_cliente: cliente.id,
      fecha_inicio,
      fecha_fin,
      total,
      estado
    };
    
    reservas.push(reserva);
    reservasHabitacion.push(reserva);
    reservasPorHabitacion.set(habitacion.id, reservasHabitacion);
  }
  
  if (reservas.length === 0) {
    console.log('   ⚠️  No se pudieron generar reservas sin solapamientos\n');
    return [];
  }
  
  const creadas = await Reserva.bulkCreate(reservas, { 
    transaction,
    validate: true 
  });
  
  const confirmadas = reservas.filter(r => r.estado === 'confirmada').length;
  const canceladas = reservas.filter(r => r.estado === 'cancelada').length;
  
  console.log(`   ✓ ${creadas.length} reservas insertadas`);
  console.log(`     - ${confirmadas} confirmadas`);
  console.log(`     - ${canceladas} canceladas`);
  console.log(`     - Sin solapamientos detectados\n`);
  
  return creadas;
}

// ============================================
// FUNCIÓN PRINCIPAL
// ============================================

async function seed() {
  const transaction = await sequelize.transaction();
  
  try {
    console.log('\n' + '='.repeat(50));
    console.log('🌱 SEED - Sistema de Gestión Hotelera');
    console.log('='.repeat(50));
    console.log(`Modo: ${RESET_MODE ? '🔄 RESET (borrar + insertar)' : '➕ INSERTAR'}`);
    console.log('='.repeat(50) + '\n');
    
    const startTime = Date.now();
    
    // Paso 1: Limpiar si es modo reset
    if (RESET_MODE) {
      await truncateAll(transaction);
    }
    
    // Paso 2: Insertar datos en orden de dependencias
    console.log('📦 Insertando datos...\n');
    
    const usuarios = await seedUsuarios(transaction);
    const habitaciones = await seedHabitaciones(transaction);
    const reservas = await seedReservas(transaction, usuarios, habitaciones);
    
    // Paso 3: Commit
    await transaction.commit();
    
    // Paso 4: Resumen final
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    
    console.log('='.repeat(50));
    console.log('✅ SEED COMPLETADO EXITOSAMENTE');
    console.log('='.repeat(50));
    console.log('\n📊 RESUMEN:\n');
    console.log(`   Usuarios:      ${usuarios.length} registros`);
    console.log(`   Habitaciones:  ${habitaciones.length} registros`);
    console.log(`   Reservas:      ${reservas.length} registros`);
    console.log(`   \n   TOTAL:         ${usuarios.length + habitaciones.length + reservas.length} registros`);
    console.log(`\n⏱️  Tiempo de ejecución: ${duration}s\n`);
    console.log('='.repeat(50));
    
    console.log('\n💡 CREDENCIALES DE ACCESO:\n');
    console.log('   Admin:');
    console.log('   📧 Email:    admin@hotel.com');
    console.log('   🔑 Password: admin123\n');
    console.log('   Empleados y Clientes:');
    console.log('   🔑 Password: empleado123 / cliente123\n');
    console.log('='.repeat(50) + '\n');
    
    process.exit(0);
    
  } catch (error) {
    await transaction.rollback();
    
    console.error('\n' + '='.repeat(50));
    console.error('❌ ERROR EN SEED');
    console.error('='.repeat(50));
    console.error('\n🔴 Descripción:', error.message);
    console.error('\n📍 Stack trace:');
    console.error(error.stack);
    console.error('\n💾 Rollback ejecutado - Base de datos sin cambios\n');
    console.error('='.repeat(50) + '\n');
    
    process.exit(1);
  }
}

// ============================================
// EJECUCIÓN
// ============================================

seed();
