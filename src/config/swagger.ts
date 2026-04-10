import swaggerJsdoc from 'swagger-jsdoc';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Early Buy Microservice API',
      version: '1.0.0',
      description: 'API de microservicio Early Buy para notificaciones de reposición de stock',
      contact: {
        name: 'Equipo Ecommerce',
        email: 'support@ecommerce.com',
      },
    },
    servers: [
      {
        url: 'http://localhost:3005',
        description: 'Servidor de desarrollo',
      },
      {
        url: 'http://localhost:3005',
        description: 'Servidor local',
      },
    ],
    components: {
      schemas: {
        Article: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              description: 'ID único del artículo en MongoDB',
            },
            articleId: {
              type: 'string',
              description: 'ID único del artículo',
            },
            name: {
              type: 'string',
              description: 'Nombre del artículo',
            },
            description: {
              type: 'string',
              description: 'Descripción del artículo',
            },
            price: {
              type: 'number',
              description: 'Precio del artículo',
            },
            stock: {
              type: 'number',
              description: 'Cantidad de stock disponible',
            },
            minStock: {
              type: 'number',
              description: 'Stock mínimo recomendado',
            },
            enabled: {
              type: 'boolean',
              description: 'Si el artículo está habilitado',
            },
            createdAt: {
              type: 'integer',
              description: 'Timestamp de creación',
            },
          },
        },
        CreateArticleRequest: {
          type: 'object',
          required: ['articleId', 'name', 'price', 'stock'],
          properties: {
            articleId: {
              type: 'string',
              description: 'ID único del artículo',
            },
            name: {
              type: 'string',
              description: 'Nombre del artículo',
            },
            description: {
              type: 'string',
              description: 'Descripción del artículo (opcional)',
            },
            price: {
              type: 'number',
              description: 'Precio del artículo',
            },
            stock: {
              type: 'number',
              description: 'Cantidad de stock disponible',
            },
            minStock: {
              type: 'number',
              description: 'Stock mínimo (default: 5)',
            },
          },
        },
        EarlyBuySubscription: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              description: 'ID único de la suscripción',
            },
            userId: {
              type: 'string',
              description: 'ID del usuario',
            },
            articleId: {
              type: 'string',
              description: 'ID del artículo',
            },
            email: {
              type: 'string',
              description: 'Email del usuario',
            },
            status: {
              type: 'string',
              enum: ['ACTIVE', 'NOTIFIED', 'CANCELED'],
              description: 'Estado de la suscripción',
            },
            createdAt: {
              type: 'integer',
              description: 'Timestamp de creación',
            },
            notifiedAt: {
              type: 'integer',
              nullable: true,
              description: 'Timestamp de notificación',
            },
          },
        },
        CreateSubscriptionRequest: {
          type: 'object',
          required: ['articleId', 'userId', 'email'],
          properties: {
            articleId: {
              type: 'string',
              description: 'ID del artículo para suscribirse',
            },
            userId: {
              type: 'string',
              description: 'ID del usuario',
            },
            email: {
              type: 'string',
              description: 'Email del usuario',
            },
          },
        },
        Error: {
          type: 'object',
          properties: {
            error: {
              type: 'string',
              description: 'Mensaje de error',
            },
          },
        },
      },
    },
  },
  apis: ['./src/routes/*.ts'],
};

export const swaggerSpec = swaggerJsdoc(options);
