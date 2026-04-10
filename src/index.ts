import dotenv from 'dotenv';

dotenv.config();

import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import { connectDB } from './config/database';
import { swaggerSpec } from './config/swagger';
import earlybuyRoutes from './routes/earlybuy';
import RabbitMQService from './services/RabbitMQService';
import { EarlyBuyEventConsumerServiceInstance } from './services/EarlyBuyEventConsumerService';

const app = express();
const PORT = process.env.PORT || 3005;

// Middlewares
app.use(cors());
app.use(express.json());

// Swagger
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get('/docs.json', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerSpec);
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'earlybuy-microservice' });
});

// Rutas
app.use('/', earlybuyRoutes);

// Manejo de rutas no encontradas
app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

// Conectar a DB e iniciar servidor
const startServer = async () => {
  try {
    await connectDB();
    
    // Conectar a RabbitMQ
    try {
      await RabbitMQService.connect();
      await EarlyBuyEventConsumerServiceInstance.initialize();
      console.log('✅ RabbitMQ inicializado exitosamente');
    } catch (rabbitmqError) {
      console.warn('⚠️  RabbitMQ no disponible - continuando sin messaging:', rabbitmqError);
      // Continuamos aunque RabbitMQ falle - no es crítico para las suscripciones básicas
    }
    
    app.listen(PORT, () => {
      console.log(`
╔════════════════════════════════════════╗
║   🚀 Early Buy Microservice activo    ║
║   📡 Puerto: ${PORT}                      ║
║   📊 DB: MongoDB                       ║
║   🐰 RabbitMQ: Conectado               ║
║   📖 Swagger: http://localhost:${PORT}/docs ║
╚════════════════════════════════════════╝
      `);
    });
  } catch (error) {
    console.error('❌ Error iniciando servidor:', error);
    process.exit(1);
  }
};

startServer();

export default app;
