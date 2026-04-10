import dotenv from 'dotenv';
dotenv.config();

import RabbitMQService from '../services/RabbitMQService';

/**
 * Script para enviar un evento de prueba de stock a RabbitMQ
 * Utiliza: ts-node src/scripts/testRabbitMQ.ts
 */
async function testRabbitMQ() {
  try {
    console.log('\n🧪 Iniciando test de RabbitMQ...\n');

    // Conectar a RabbitMQ
    await RabbitMQService.connect();

    // Declarar el exchange (si no existe)
    await RabbitMQService.declareFanoutExchange('catalog.events');
    console.log('✅ Exchange "catalog.events" declarado\n');

    // Simular evento de stock - artículo que pasa de 0 a 1
    const stockUpdateEvent = {
      articleId: 'article-001',
      stock: 50,
      previousStock: 0,
      timestamp: new Date().toISOString(),
      source: 'catalog-microservice',
    };

    console.log('📤 Enviando evento de prueba:');
    console.log(JSON.stringify(stockUpdateEvent, null, 2));
    console.log('');

    // Publicar evento
    const published = await RabbitMQService.publish(
      'catalog.events',
      '',
      stockUpdateEvent
    );

    if (published) {
      console.log('✅ Evento publicado exitosamente');
      console.log('💡 Verifica la consola del microservicio para ver si procesa el evento');
    } else {
      console.log('⚠️  El evento no se publicó (posible buffer lleno)');
    }

    // Desconectar
    await RabbitMQService.disconnect();
    console.log('\n✨ Test completado\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error en test:', error);
    process.exit(1);
  }
}

testRabbitMQ();
