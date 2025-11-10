# Sistema de Gestión Hotelera

API REST para gestión hotelera con Node.js + React. Sistema de reservas, usuarios y habitaciones.

## Funcionalidades
- Autenticación JWT con roles (admin, empleado, cliente)
- Gestión de usuarios unificada
- CRUD de habitaciones
- Sistema de reservas con validaciones
- Exportación PDF de comprobantes
- Panel administrativo

## Estructura

**Backend:** Node.js + Express + Sequelize + MySQL  
**Frontend:** React + Context API + jsPDF

## Instalación

**Requisitos:** Node.js, MySQL

```bash
# Clonar repo
git clone <url-del-repo>

# Backend
cd EFI-HABITACIONES-BACK-main
npm install

# Frontend  
cd ../EFI-HABITACIONES-FRONT-main
npm install
```

## Configuración Base de Datos

1. Editar `/config/config.json`:
```json
{
  "development": {
    "username": "root",
    "password": "tu_password",
    "database": "hotel_db",
    "host": "127.0.0.1",
    "dialect": "mysql"
  }
}
```

2. Crear BD y migrar:
```bash
mysql -u root -p -e "CREATE DATABASE hotel_db;"
npm run migrate
```

## � Ejecución del Sistema

### 🔙 **Levantar Backend (API)**
```bash
cd EFI-HABITACIONES-BACK-main
npm run dev
# ✅ Servidor en: http://localhost:3000
# ✅ Swagger UI: http://localhost:3000/api-docs
```

### 🖥️ **Levantar Frontend (React)**
```bash
cd EFI-HABITACIONES-FRONT-main
npm run dev
# ✅ Aplicación en: http://localhost:5173
# ✅ Con hot reload automático
```

### 📖 **Documentación API Completa (Swagger)**

**🌐 Acceso:** `http://localhost:3000/api-docs`

#### ✨ **Características de Swagger UI:**
- 🎯 **100% de endpoints documentados** con ejemplos reales
- 🔐 **Autenticación integrada** - Botón "Authorize" con JWT
- 📝 **Esquemas completos** de request/response
- ✅ **Validaciones explicadas** para cada campo
- 🧪 **Pruebas en vivo** - "Try it out" funcional
- 📊 **Códigos de estado** y mensajes de error detallados

#### 🔑 **Cómo usar la documentación:**
1. **Inicia backend:** `npm run dev` 
2. **Abre:** `http://localhost:3000/api-docs`
3. **Login:** Usa endpoint `POST /auth/login` 
4. **Autoriza:** Click "Authorize" → `Bearer {tu_token_jwt}`
5. **Explora:** Todos los endpoints listos para probar

## URLs y Credenciales

| Servicio | URL |
|----------|-----|
| Frontend | `http://localhost:5173` |
| Backend | `http://localhost:3000` |
| Swagger | `http://localhost:3000/api-docs` |

**Login:** admin@hotel.com / admin123

## Endpoints Principales

- `POST /auth/login` - Login  
- `POST /auth/register` - Registro
- `GET /rooms` - Listar habitaciones
- `POST /reservations` - Crear reserva
- `GET /reservations` - Ver reservas

> Ver documentación completa: `http://localhost:3000/api-docs`

## Stack Técnico

**Backend:** Node.js, Express, Sequelize, MySQL, JWT  
**Frontend:** React, Axios, jsPDF

