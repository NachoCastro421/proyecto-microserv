import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import { EarlyBuySubscription } from '../models/EarlyBuySubscription';
import { EarlyBuyNotificationLog } from '../models/EarlyBuyNotificationLog';

const MONGO_URL = process.env.MONGO_URL || 'mongodb://localhost:27017/earlybuy';

async function seedDatabase() {
  try {
    console.log('\n📝 Iniciando seeding de datos de prueba...');
    console.log(`📍 Conectando a: ${MONGO_URL}\n`);

    // Conectar a MongoDB
    await mongoose.connect(MONGO_URL);
    console.log('✅ Conectado a MongoDB\n');

    // Limpiar colecciones existentes
    await EarlyBuySubscription.deleteMany({});
    await EarlyBuyNotificationLog.deleteMany({});
    console.log('🗑️  Colecciones limpias\n');

    // ==================== SUSCRIPCIONES ====================
    const testSubscriptions = [
      {
        userId: 'user-123',
        articleId: 'article-001',
        email: 'juan@example.com',
        status: 'ACTIVE',
        notifiedAt: null,
        createdAt: new Date('2025-03-01'),
      },
      {
        userId: 'user-123',
        articleId: 'article-002',
        email: 'juan@example.com',
        status: 'ACTIVE',
        notifiedAt: null,
        createdAt: new Date('2025-03-05'),
      },
      {
        userId: 'user-456',
        articleId: 'article-003',
        email: 'maria@example.com',
        status: 'NOTIFIED',
        notifiedAt: new Date('2025-03-10'),
        createdAt: new Date('2025-02-28'),
      },
      {
        userId: 'user-789',
        articleId: 'article-004',
        email: 'carlos@example.com',
        status: 'CANCELED',
        notifiedAt: null,
        createdAt: new Date('2025-03-15'),
      },
      {
        userId: 'user-999',
        articleId: 'article-005',
        email: 'ana@example.com',
        status: 'ACTIVE',
        notifiedAt: null,
        createdAt: new Date(),
      },
    ];

    const testLogs = [
      {
        subscriptionId: null,
        notificationType: 'EMAIL',
        sentAt: new Date('2025-03-10'),
        error: null,
        retries: 0,
        createdAt: new Date('2025-03-10'),
      },
      {
        subscriptionId: null,
        notificationType: 'EVENT',
        sentAt: new Date('2025-03-11'),
        error: null,
        retries: 0,
        createdAt: new Date('2025-03-11'),
      },
    ];

    // Insertar suscripciones
    const insertedSubscriptions = await EarlyBuySubscription.insertMany(testSubscriptions);
    console.log(`✅ ${insertedSubscriptions.length} suscripciones insertadas\n`);

    // Mostrar suscripciones
    console.log('📋 SUSCRIPCIONES CREADAS:');
    console.log('═══════════════════════════════════════════════════════════');
    insertedSubscriptions.forEach((sub, index) => {
      const statusEmoji = sub.status === 'ACTIVE' ? '✅' : sub.status === 'NOTIFIED' ? '📬' : '❌';
      console.log(`
${index + 1}. ${statusEmoji} Usuario: ${sub.userId}
   Artículo: ${sub.articleId}
   Email: ${sub.email}
   Estado: ${sub.status}
   Creado: ${sub.createdAt.toLocaleString('es-AR')}
      `);
    });

    // Insertar logs con referencias a suscripciones
    testLogs[0].subscriptionId = insertedSubscriptions[2]._id as any;
    testLogs[1].subscriptionId = insertedSubscriptions[0]._id as any;

    const insertedLogs = await EarlyBuyNotificationLog.insertMany(testLogs);
    console.log(`✅ ${insertedLogs.length} logs de notificación insertados\n`);

    // Estadísticas finales
    const totalSubs = await EarlyBuySubscription.countDocuments();
    const activeSubs = await EarlyBuySubscription.countDocuments({ status: 'ACTIVE' });
    const notifiedSubs = await EarlyBuySubscription.countDocuments({ status: 'NOTIFIED' });
    const canceledSubs = await EarlyBuySubscription.countDocuments({ status: 'CANCELED' });

    console.log('📈 ESTADÍSTICAS FINALES:');
    console.log('═══════════════════════════════════════════════════════════');
    console.log('\n📋 SUSCRIPCIONES:');
    console.log(`  Total: ${totalSubs}`);
    console.log(`  ✅ Activas: ${activeSubs}`);
    console.log(`  📬 Notificadas: ${notifiedSubs}`);
    console.log(`  ❌ Canceladas: ${canceledSubs}`);
    console.log(`\n📝 Logs: ${insertedLogs.length}\n`);

    console.log('✨ Seeding completado exitosamente!');
    console.log('═══════════════════════════════════════════════════════════\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error durante seeding:', error);
    process.exit(1);
  }
}

seedDatabase();
