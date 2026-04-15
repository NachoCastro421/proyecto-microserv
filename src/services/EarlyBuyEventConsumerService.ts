import { Message } from 'amqplib';
import RabbitMQService from './RabbitMQService';
import EarlyBuyService from './EarlyBuyService';

/**
 * Servicio para consumir eventos de RabbitMQ
 * Escucha cuando un artículo tiene stock disponible y notifica a usuarios suscritos
 */
class EarlyBuyEventConsumerService {
  private isInitialized: boolean = false;

  /**
   * Inicializar consumers de RabbitMQ
   */
  async initialize(): Promise<void> {
    try {
      console.log('📡 Inicializando consumers de Early Buy...');

      // Declarar exchanges
      await RabbitMQService.declareFanoutExchange('catalog.events');
      await RabbitMQService.declareFanoutExchange('earlybuy.events');

      // Declarar queue para stock updates
      await RabbitMQService.declareQueue('earlybuy.stock-updates', {
        arguments: {
          'x-dead-letter-exchange': 'catalog.events.dlq',
        },
      });

      // Declarar dead letter exchange y queue
      await RabbitMQService.declareDirectExchange('catalog.events.dlq');
      await RabbitMQService.declareQueue('earlybuy.dlq');
      await RabbitMQService.bindQueue('earlybuy.dlq', 'catalog.events.dlq', 'stock-update-error');

      // Hacer binding de la queue al exchange
      await RabbitMQService.bindQueue('earlybuy.stock-updates', 'catalog.events', '');

      // Iniciar consumer
      await RabbitMQService.consume('earlybuy.stock-updates', (msg) =>
        this.handleStockUpdate(msg)
      );

      this.isInitialized = true;
      console.log('✅ Consumers de Early Buy inicializados');
    } catch (error) {
      console.error('❌ Error inicializando consumers:', error);
      throw error;
    }
  }

  /**
   * Manejar evento de actualización de stock desde Catalog
   * Esperado: { articleId: string, stock: number, previousStock: number }
   */
  private async handleStockUpdate(msg: Message | null): Promise<void> {
    if (!msg) return;

    try {
      const content = JSON.parse(msg.content.toString());
      console.log('📦 Evento de stock recibido:', content);

      const { articleId, stock, previousStock } = content;

      // Validar que el artículo ahora tiene stock
      if (stock > 0 && previousStock <= 0) {
        console.log(`✅ Artículo ${articleId} ahora tiene stock disponible`);

        // Obtener todas las suscripciones activas para este artículo
        const subscriptions = await EarlyBuyService.getActiveSubscriptionsForArticle(articleId);

        if (subscriptions.length > 0) {
          console.log(`📬 Notificando a ${subscriptions.length} usuario(s) para artículo ${articleId}`);

          // Aquí iría la lógica de envío de notificaciones (email, evento, etc)
          for (const subscription of subscriptions) {
            // Cambiar estado a NOTIFIED
            await EarlyBuyService.updateSubscriptionStatus(
              subscription._id.toString(),
              'NOTIFIED',
              new Date()
            );

            // Publicar evento de notificación
            await RabbitMQService.publish(
              'earlybuy.events',
              'user.notified',
              {
                subscriptionId: subscription._id,
                userId: subscription.userId,
                articleId: subscription.articleId,
                email: subscription.email,
                timestamp: new Date().toISOString(),
              }
            );

            console.log(`📧 Notificación enviada a ${subscription.email}`);
          }
        }
      }
    } catch (error) {
      console.error('❌ Error procesando stock update:', error);
      throw error; // Re-lanzar para que se pase a DLQ
    }
  }

  /**
   * Detener los consumers
   */
  async stop(): Promise<void> {
    this.isInitialized = false;
    console.log('⏹️  Consumers detenidos');
  }

  /**
   * Verificar si está inicializado
   */
  isReady(): boolean {
    return this.isInitialized;
  }
}

export const EarlyBuyEventConsumerServiceInstance = new EarlyBuyEventConsumerService();
