const swaggerJSDoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Sistema de Gestión Hotelera - API',
      version: '1.0.0',
      description: 'API REST para gestión hotelera con autenticación JWT, reservas y administración.',
      contact: {
        name: 'Soporte API',
        email: 'support@hotel.com'
      }
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Servidor local',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Usar: Bearer {tu_jwt_token}',
        },
      },
      schemas: {
        Usuario: {
          type: 'object',
          description: 'Modelo unificado de usuario - Todos los roles usan la misma tabla',
          properties: {
            id: {
              type: 'integer',
              description: 'ID único del usuario (auto-incremental)',
              example: 1,
              readOnly: true,
            },
            nombre: {
              type: 'string',
              description: 'Nombre completo del usuario',
              example: 'Juan Pérez González',
              minLength: 2,
              maxLength: 100,
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'Email único - usado para login',
              example: 'juan.perez@hotel.com',
            },
            edad: {
              type: 'integer',
              description: 'Edad del usuario (opcional)',
              example: 32,
              minimum: 18,
              maximum: 120,
            },
            documento_identidad: {
              type: 'string',
              description: 'DNI/CI (7-8 dígitos, requerido para reservas)',
              example: '12345678',
              pattern: '^\\d{7,8}$',
            },
            telefono: {
              type: 'string',
              description: 'Teléfono de contacto (requerido para reservas)',
              example: '+54 351 123-4567',
            },
            password: {
              type: 'string',
              description: 'Contraseña encriptada con bcrypt',
              example: '$2b$10$...',
              writeOnly: true,
            },
            rol: {
              type: 'string',
              enum: ['admin', 'empleado', 'cliente'],
              description: 'Rol dinámico del usuario (admins pueden cambiar roles)',
              example: 'cliente',
            },
            is_active: {
              type: 'boolean',
              description: 'Estado activo del usuario',
              example: true,
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Fecha de creación',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Fecha de última actualización',
            },
          },
        },
        Habitacion: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              description: 'ID único de la habitación',
              example: 1,
            },
            numero_habitacion: {
              type: 'integer',
              description: 'Número único de habitación',
              example: 101,
            },
            tipo: {
              type: 'string',
              description: 'Tipo de habitación',
              example: 'individual',
              enum: ['individual', 'doble', 'matrimonial', 'suite'],
            },
            precio_noche: {
              type: 'number',
              format: 'decimal',
              description: 'Precio por noche en pesos',
              example: 15000.00,
              minimum: 0,
            },
            disponible: {
              type: 'boolean',
              description: 'Disponibilidad de la habitación',
              example: true,
            },
            url_imagen: {
              type: 'string',
              description: 'URL de la imagen de la habitación',
              example: 'https://example.com/images/room101.jpg',
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
            },
          },
        },
        Reserva: {
          type: 'object',
          description: 'Reserva de habitación con relaciones a Usuario y Habitación',
          properties: {
            id: {
              type: 'integer',
              description: 'ID único de la reserva (auto-incremental)',
              example: 15,
              readOnly: true,
            },
            id_habitacion: {
              type: 'integer',
              description: 'ID de la habitación reservada (foreign key)',
              example: 3,
            },
            id_cliente: {
              type: 'integer',
              description: 'ID del usuario (mantiene nombre por compatibilidad)',
              example: 7,
            },
            fecha_inicio: {
              type: 'string',
              format: 'date',
              description: 'Fecha de entrada (check-in) - YYYY-MM-DD',
              example: '2025-11-15',
            },
            fecha_fin: {
              type: 'string',
              format: 'date',  
              description: 'Fecha de salida (check-out) - YYYY-MM-DD',
              example: '2025-11-18',
            },
            total: {
              type: 'number',
              format: 'decimal',
              description: 'Precio total calculado (noches × precio_noche)',
              example: 180000.00,
              minimum: 0,
            },
            estado: {
              type: 'string',
              enum: ['confirmada', 'cancelada'],
              description: 'Estado de la reserva (confirmada por defecto)',
              example: 'confirmada',
              default: 'confirmada',
            },
            observaciones: {
              type: 'string',
              description: 'Notas adicionales de la reserva (opcional)',
              example: 'Cliente solicita vista al mar',
              maxLength: 500,
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
            },
            habitacion: {
              $ref: '#/components/schemas/Habitacion',
              description: 'Datos de la habitación (cuando se incluye)',
            },
            usuario: {
              $ref: '#/components/schemas/Usuario',
              description: 'Datos del usuario que hizo la reserva (cuando se incluye)',
            },
          },
        },
        LoginRequest: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: {
              type: 'string',
              format: 'email',
              description: 'Correo electrónico del usuario',
              example: 'admin@hotel.com',
            },
            password: {
              type: 'string',
              description: 'Contraseña del usuario',
              example: 'admin123',
              minLength: 6,
            },
          },
          example: {
            email: 'admin@hotel.com',
            password: 'admin123',
          },
        },
        RegisterRequest: {
          type: 'object',
          required: ['nombre', 'email', 'password', 'edad', 'documento_identidad', 'telefono'],
          properties: {
            nombre: {
              type: 'string',
              description: 'Nombre completo del usuario',
              example: 'Juan Pérez',
              minLength: 1,
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'Correo electrónico único',
              example: 'juan@hotel.com',
            },
            password: {
              type: 'string',
              description: 'Contraseña (mínimo 6 caracteres)',
              example: 'password123',
              minLength: 6,
            },
            edad: {
              type: 'integer',
              description: 'Edad del usuario',
              example: 30,
              minimum: 1,
              maximum: 120,
            },
            documento_identidad: {
              type: 'string',
              description: 'DNI argentino (7 u 8 dígitos)',
              example: '12345678',
              pattern: '^\\d{7,8}$',
            },
            telefono: {
              type: 'string',
              description: 'Teléfono de contacto',
              example: '351-123-4567',
            },
            rol: {
              type: 'string',
              enum: ['admin', 'empleado', 'cliente'],
              description: 'Rol del usuario (por defecto: cliente)',
              example: 'cliente',
            },
          },
          example: {
            nombre: 'Juan Pérez',
            email: 'juan@hotel.com',
            password: 'juan123',
            edad: 30,
            documento_identidad: '12345678',
            telefono: '351-123-4567',
            rol: 'cliente',
          },
        },
        ReservaRequest: {
          type: 'object',
          required: ['id_habitacion', 'fecha_inicio', 'fecha_fin'],
          properties: {
            id_habitacion: {
              type: 'integer',
              description: 'ID de la habitación a reservar',
              example: 1,
            },
            fecha_inicio: {
              type: 'string',
              format: 'date',
              description: 'Fecha de check-in (YYYY-MM-DD)',
              example: '2025-12-01',
            },
            fecha_fin: {
              type: 'string',
              format: 'date',
              description: 'Fecha de check-out (YYYY-MM-DD)',
              example: '2025-12-05',
            },
          },
          example: {
            id_habitacion: 1,
            fecha_inicio: '2025-12-01',
            fecha_fin: '2025-12-05',
          },
        },
        HabitacionRequest: {
          type: 'object',
          required: ['numero_habitacion', 'tipo', 'precio_noche'],
          properties: {
            numero_habitacion: {
              type: 'integer',
              description: 'Número único de habitación',
              example: 101,
            },
            tipo: {
              type: 'string',
              description: 'Tipo de habitación',
              example: 'individual',
            },
            precio_noche: {
              type: 'number',
              format: 'decimal',
              description: 'Precio por noche',
              example: 15000,
              minimum: 0,
            },
            disponible: {
              type: 'boolean',
              description: 'Disponibilidad (por defecto: true)',
              example: true,
            },
          },
        },
        SuccessResponse: {
          type: 'object',
          properties: {
            message: {
              type: 'string',
              example: 'Operación exitosa',
            },
            data: {
              type: 'object',
              description: 'Datos de respuesta',
            },
          },
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            message: {
              type: 'string',
              example: 'Mensaje de error',
            },
            error: {
              type: 'string',
              example: 'Detalle técnico del error',
            },
          },
        },
        AuthResponse: {
          type: 'object',
          properties: {
            message: {
              type: 'string',
              example: 'Login exitoso',
            },
            token: {
              type: 'string',
              description: 'JWT token para autenticación',
              example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
            },
            user: {
              $ref: '#/components/schemas/Usuario',
            },
          },
        },
      },
      parameters: {
        IdPath: {
          name: 'id',
          in: 'path',
          required: true,
          description: 'ID del recurso',
          schema: {
            type: 'integer',
            example: 1,
          },
        },
        QueryFilter: {
          name: 'q',
          in: 'query',
          description: 'Filtro de búsqueda',
          schema: {
            type: 'string',
            example: 'Juan',
          },
        },
        EstadoFilter: {
          name: 'estado',
          in: 'query',
          description: 'Filtrar por estado',
          schema: {
            type: 'string',
            enum: ['confirmada', 'cancelada'],
          },
        },
      },
      responses: {
        UnauthorizedError: {
          description: 'Token de acceso faltante o inválido',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ErrorResponse',
              },
              example: {
                message: 'Token no proporcionado o inválido',
              },
            },
          },
        },
        ForbiddenError: {
          description: 'Acceso denegado por rol insuficiente',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ErrorResponse',
              },
              example: {
                message: 'Acceso denegado. Rol insuficiente.',
              },
            },
          },
        },
        NotFoundError: {
          description: 'Recurso no encontrado',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ErrorResponse',
              },
              example: {
                message: 'Recurso no encontrado',
              },
            },
          },
        },
        ValidationError: {
          description: 'Error de validación de datos',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/ErrorResponse',
              },
              example: {
                message: 'Datos de entrada inválidos',
                error: 'El campo email es requerido',
              },
            },
          },
        },
      },
    },
    tags: [
      {
        name: 'Autenticación',
        description: 'Login y registro de usuarios',
      },
      {
        name: 'Usuarios', 
        description: 'Gestión de usuarios y roles (Admin)',
      },
      {
        name: 'Clientes',
        description: 'Gestión de clientes del hotel',
      },
      {
        name: 'Habitaciones',
        description: 'Gestión de habitaciones',
      },
      {
        name: 'Reservas',
        description: 'Sistema de reservas',
      },
    ],
  },
  apis: [
    './routes/auth.routes.js',
    './routes/rooms.routes.js', 
    './routes/reservations.routes.js', 
    './routes/clients.routes.js',
    './routes/users.routes.js'
  ],
};

const specs = swaggerJSDoc(options);

module.exports = {
  swaggerUi,
  specs,
};